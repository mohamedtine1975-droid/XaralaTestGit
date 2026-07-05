const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');

beforeEach(() => {
  store.reset();
});

function inscriptionValide(overrides = {}) {
  return {
    name: 'Awa Diop',
    email: 'awa.diop@example.com',
    phone_whatsapp: '+221771234567',
    city: 'Dakar',
    ...overrides,
  };
}

describe('POST /registrations', () => {
  test('accepte une inscription valide', async () => {
    const res = await request(app).post('/registrations').send(inscriptionValide());

    expect(res.status).toBe(201);
    expect(res.body.inscription.email).toBe('awa.diop@example.com');
  });

  test('rejette un téléphone invalide', async () => {
    const res = await request(app)
      .post('/registrations')
      .send(inscriptionValide({ phone_whatsapp: '0771234567' })); // sans +221

    expect(res.status).toBe(400);
    expect(res.body.erreurs.some((e) => e.toLowerCase().includes('téléphone'))).toBe(true);
  });

  test('refuse un doublon avec le même email', async () => {
    await request(app).post('/registrations').send(inscriptionValide());
    const res2 = await request(app)
      .post('/registrations')
      .send(inscriptionValide({ phone_whatsapp: '+221779999999' }));

    expect(res2.status).toBe(200);
    expect(res2.body.message).toMatch(/déjà inscrit/i);
    expect(store.registrations.length).toBe(1); // pas de doublon créé
  });

  test('refuse un doublon avec le même téléphone (email différent)', async () => {
    await request(app).post('/registrations').send(inscriptionValide());
    const res2 = await request(app)
      .post('/registrations')
      .send(inscriptionValide({ email: 'autre@example.com' }));

    expect(res2.status).toBe(200);
    expect(store.registrations.length).toBe(1);
  });

  test('ignore silencieusement une soumission de bot (honeypot rempli)', async () => {
    const res = await request(app)
      .post('/registrations')
      .send({ ...inscriptionValide(), website: 'http://spam.example.com' });

    expect(res.status).toBe(201); // on répond comme si ça avait marché
    expect(store.registrations.length).toBe(0); // mais on n'a rien enregistré
  });

  test('supporte un pic de requêtes simultanées sans planter', async () => {
    const requetes = Array.from({ length: 15 }, (_, i) =>
      request(app).post('/registrations').send(
        inscriptionValide({
          email: `user${i}@example.com`,
          phone_whatsapp: `+221${770000000 + i}`,
        })
      )
    );

    const resultats = await Promise.all(requetes);
    const codes = resultats.map((r) => r.status);

    // Certaines passent (201), d'autres sont bloquées par le rate limiter (429)
    // -> c'est le comportement attendu, pas un crash.
    expect(codes.every((c) => [201, 429].includes(c))).toBe(true);
  }, 10000);
});
