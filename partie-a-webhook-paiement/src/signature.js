const crypto = require('crypto');

/**
 * On vérifie que le webhook vient bien de l'agrégateur de paiement (Wave/Orange Money)
 * et pas d'un pirate qui essaierait de nous envoyer un faux "paiement réussi".
 *
 * Méthode choisie : HMAC-SHA256
 * -> On a un "secret partagé" connu seulement par nous et l'agrégateur
 * -> On calcule une empreinte (hash) du contenu du webhook avec ce secret
 * -> Si notre empreinte calculée == la signature envoyée, c'est authentique
 *    (personne d'autre ne connaît le secret pour fabriquer la même empreinte)
 */
function calculerSignature(payload, secret) {
  const message = `${payload.transaction_id}.${payload.order_id}.${payload.status}.${payload.amount}.${payload.timestamp}`;
  return crypto.createHmac('sha256', secret).update(message).digest('hex');
}

function signatureEstValide(payload, secret) {
  const signatureAttendue = calculerSignature(payload, secret);
  const bufAttendu = Buffer.from(signatureAttendue);
  const bufRecu = Buffer.from(payload.signature || '');

  // timingSafeEqual : compare deux chaînes sans laisser un attaquant deviner
  // la bonne signature en mesurant le temps de réponse (attaque par timing).
  if (bufAttendu.length !== bufRecu.length) return false;
  return crypto.timingSafeEqual(bufAttendu, bufRecu);
}

module.exports = { calculerSignature, signatureEstValide };
