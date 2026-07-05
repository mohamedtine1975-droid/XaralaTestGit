const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');
const { calculerSignature } = require('../src/signature');
const { SECRET } = require('../src/webhookController');

// Construit un webhook "valide" (avec la bonne signature calculée automatiquement)
// pour ne pas avoir à la recalculer à la main dans chaque test.
function construirePayload(overrides = {}) {
  const base = {
    transaction_id: 'txn_001',
    order_id: 'order_001',
    status: 'success',
    amount: 15000,
    timestamp: '2026-07-05T10:00:00Z',
  };
  const payload = { ...base, ...overrides };
  payload.signature = calculerSignature(payload, SECRET);
  return payload;
}

beforeEach(() => {
  store.reset();
  store.creerCommandeDeTest('order_001', 15000);
});

describe('POST /webhooks/payment', () => {
  test('valide un paiement réussi et marque la commande payée', async () => {
    const res = await request(app).post('/webhooks/payment').send(construirePayload());

    expect(res.status).toBe(200);
    expect(store.getCommande('order_001').status).toBe('paid');
  });

  test('rejoue le même webhook 3 fois -> traité une seule fois (idempotence)', async () => {
    const payload = construirePayload();

    await request(app).post('/webhooks/payment').send(payload);
    await request(app).post('/webhooks/payment').send(payload);
    const troisiemeAppel = await request(app).post('/webhooks/payment').send(payload);

    expect(troisiemeAppel.body.message).toMatch(/déjà traité/i);
    // la commande reste "paid", elle n'a pas été traitée 3 fois
    expect(store.getCommande('order_001').status).toBe('paid');
  });

  test('rejette un webhook avec une signature invalide', async () => {
    const payload = construirePayload();
    payload.signature = 'une-signature-bidon';

    const res = await request(app).post('/webhooks/payment').send(payload);

    expect(res.status).toBe(401);
    // rien n'a été modifié, la commande reste "pending"
    expect(store.getCommande('order_001').status).toBe('pending');
  });

  test('détecte un montant incohérent et ne valide pas la commande', async () => {
    // La commande order_001 vaut 15000, on envoie un webhook signé pour 99999
    const payload = construirePayload({ amount: 99999 });

    const res = await request(app).post('/webhooks/payment').send(payload);

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/anomalie/i);
    expect(store.getCommande('order_001').status).toBe('pending'); // pas payée
  });

  test("rejette un webhook pour une commande qui n'existe pas", async () => {
    const payload = construirePayload({ order_id: 'commande-inexistante' });

    const res = await request(app).post('/webhooks/payment').send(payload);

    expect(res.status).toBe(404);
  });
});
