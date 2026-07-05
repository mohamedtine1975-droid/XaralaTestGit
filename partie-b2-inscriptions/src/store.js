/**
 * Liste en mémoire, simple pour ce test de 3h.
 * En vrai projet : table SQL avec un INDEX UNIQUE sur email et sur phone_whatsapp,
 * pour que la base de données elle-même bloque un doublon même en cas de bug côté code.
 */
const registrations = [];

function trouverParEmailOuTelephone(email, phone) {
  return registrations.find((r) => r.email === email || r.phone_whatsapp === phone);
}

function ajouterInscription(data) {
  const inscription = {
    id: registrations.length + 1,
    ...data,
    createdAt: new Date().toISOString(),
  };
  registrations.push(inscription);
  return inscription;
}

function reset() {
  registrations.length = 0;
}

module.exports = { trouverParEmailOuTelephone, ajouterInscription, reset, registrations };
