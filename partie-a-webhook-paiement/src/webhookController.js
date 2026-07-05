const store = require('./store');
const { signatureEstValide } = require('./signature');

// Dans un vrai projet, ce secret viendrait d'une variable d'environnement (.env),
// jamais écrit en dur dans le code.
const SECRET = process.env.WEBHOOK_SECRET || 'secret-partage-de-test';

/**
 * Simule la livraison de l'accès au cours au client.
 * En vrai on appellerait ici un vrai service (envoi d'email, activation de compte...).
 */
function declencherLivraison(orderId) {
  console.log(`[LIVRAISON] Accès au cours débloqué pour la commande ${orderId}`);
}

function traiterWebhookPaiement(req, res) {
  const payload = req.body;
  const { transaction_id, order_id, status, amount } = payload;

  // ─── Étape 1 : les champs obligatoires sont-ils présents ? ───────────────
  if (!transaction_id || !order_id || !status || amount === undefined) {
    return res.status(400).json({ error: 'Champs manquants dans le webhook' });
  }

  // ─── Étape 2 : la signature est-elle valide ? ─────────────────────────────
  // Si c'est faux, ça ne deviendra jamais vrai en rejouant : on rejette direct.
  if (!signatureEstValide(payload, SECRET)) {
    console.warn(`[SECURITE] Signature invalide pour la transaction ${transaction_id}`);
    return res.status(401).json({ error: 'Signature invalide' });
  }

  // ─── Étape 3 : idempotence ─────────────────────────────────────────────────
  // L'agrégateur rejoue parfois le même webhook plusieurs fois (réseau instable).
  // Si on l'a déjà traité, on ne refait rien : ça évite la double livraison.
  if (store.evenementDejaTraite(transaction_id)) {
    console.log(`[IDEMPOTENCE] Webhook ${transaction_id} déjà traité, on ignore ce doublon`);
    return res.status(200).json({ message: 'Déjà traité, aucune action supplémentaire' });
  }

  // ─── Étape 4 : la commande existe-t-elle vraiment ? ────────────────────────
  const commande = store.getCommande(order_id);
  if (!commande) {
    return res.status(404).json({ error: 'Commande introuvable' });
  }

  // ─── Étape 5 : cohérence du montant ────────────────────────────────────────
  if (amount !== commande.amount) {
    console.error(
      `[ANOMALIE] Montant incohérent pour ${order_id} : reçu ${amount}, attendu ${commande.amount}`
    );
    store.enregistrerEvenement(transaction_id, { ...payload, resultat: 'anomalie_montant' });
    // On répond 200 volontairement : rejouer ce webhook ne réparera jamais
    // l'incohérence tout seul, ça doit être vérifié manuellement (fraude ou bug).
    // Répondre une erreur ferait juste rejouer indéfiniment un webhook cassé.
    return res.status(200).json({ message: 'Anomalie détectée et tracée, commande non validée' });
  }

  // ─── Étape 6 : tout est bon, on traite le paiement ─────────────────────────
  if (status === 'success') {
    store.marquerCommandePayee(order_id);
    store.enregistrerEvenement(transaction_id, { ...payload, resultat: 'paiement_valide' });
    declencherLivraison(order_id); // UNE seule action de livraison, jamais deux
    return res.status(200).json({ message: 'Paiement validé, commande marquée payée' });
  }

  if (status === 'failed') {
    store.marquerCommandeEchouee(order_id);
    store.enregistrerEvenement(transaction_id, { ...payload, resultat: 'paiement_echoue' });
    return res.status(200).json({ message: 'Paiement échoué, commande mise à jour' });
  }

  return res.status(400).json({ error: 'Statut de paiement inconnu' });
}

module.exports = { traiterWebhookPaiement, declencherLivraison, SECRET };
