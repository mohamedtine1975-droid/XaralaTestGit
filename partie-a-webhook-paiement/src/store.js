/**
 * "Base de données" en mémoire, volontairement simple pour ce test de 3h.
 *
 * En vrai projet (avec plus de temps) : PostgreSQL/MySQL avec une vraie table
 * "payment_events" ayant une contrainte UNIQUE sur transaction_id, pour que
 * la base de données elle-même empêche un doublon (sécurité en plus du code).
 */

const orders = new Map(); // orderId -> { id, amount, status }
const paymentEvents = new Map(); // transactionId -> { ...event, processedAt }

function creerCommandeDeTest(id, amount) {
  orders.set(id, { id, amount, status: 'pending' });
}

function getCommande(orderId) {
  return orders.get(orderId);
}

function marquerCommandePayee(orderId) {
  const commande = orders.get(orderId);
  if (commande) commande.status = 'paid';
}

function marquerCommandeEchouee(orderId) {
  const commande = orders.get(orderId);
  if (commande) commande.status = 'failed';
}

function evenementDejaTraite(transactionId) {
  return paymentEvents.has(transactionId);
}

function enregistrerEvenement(transactionId, data) {
  paymentEvents.set(transactionId, { ...data, processedAt: new Date().toISOString() });
}

function getEvenement(transactionId) {
  return paymentEvents.get(transactionId);
}

// Utile pour repartir de zéro entre chaque test
function reset() {
  orders.clear();
  paymentEvents.clear();
}

module.exports = {
  creerCommandeDeTest,
  getCommande,
  marquerCommandePayee,
  marquerCommandeEchouee,
  evenementDejaTraite,
  enregistrerEvenement,
  getEvenement,
  reset,
};
