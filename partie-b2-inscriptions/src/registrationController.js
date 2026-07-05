const store = require('./store');
const { validerInscription } = require('./validation');
const { envoyerAvecRetry } = require('./webhookOutgoing');

async function creerInscription(req, res) {
  const data = req.body;

  // ─── Anti-bot léger : champ "honeypot" ─────────────────────────────────────
  // "website" est un champ caché dans le formulaire, invisible pour un humain,
  // mais qu'un bot qui remplit tous les champs automatiquement va remplir.
  // S'il est rempli, on fait semblant que tout va bien (pour ne pas apprendre
  // au bot qu'on l'a détecté) mais on n'enregistre rien.
  if (data.website) {
    console.warn('[ANTI-BOT] Champ honeypot rempli, requête silencieusement ignorée');
    return res.status(201).json({ message: 'Inscription reçue' });
  }

  // ─── Validation stricte des champs ─────────────────────────────────────────
  const erreurs = validerInscription(data);
  if (erreurs.length > 0) {
    return res.status(400).json({ erreurs });
  }

  // ─── Anti-doublon : même email OU même téléphone déjà inscrit ? ───────────
  const existant = store.trouverParEmailOuTelephone(data.email, data.phone_whatsapp);
  if (existant) {
    return res.status(200).json({
      message: 'Vous êtes déjà inscrit(e)',
      inscription: existant,
    });
  }

  // ─── Enregistrement de la nouvelle inscription ─────────────────────────────
  const inscription = store.ajouterInscription({
    name: data.name,
    email: data.email,
    phone_whatsapp: data.phone_whatsapp,
    city: data.city,
  });

  // ─── Notification du système d'automatisation externe, avec retry ─────────
  const resultatWebhook = await envoyerAvecRetry(inscription);
  if (!resultatWebhook.succes) {
    console.error(`[ALERTE] Webhook sortant définitivement échoué pour l'inscription #${inscription.id}`);
  }

  return res.status(201).json({ message: 'Inscription réussie', inscription });
}

module.exports = { creerInscription };
