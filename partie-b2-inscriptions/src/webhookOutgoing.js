/**
 * Simule l'envoi de chaque nouvelle inscription vers un système d'automatisation
 * externe (type HubSpot/Zapier). Dans le vrai projet, on ferait un vrai appel
 * fetch() vers l'URL du service. Ici, on la "mock" pour le test.
 */
async function appelerServiceExterneMock(inscription) {
  // On simule un appel qui échoue parfois (30% de chance), pour pouvoir
  // vérifier que notre logique de retry fonctionne bien.
  const succes = Math.random() > 0.3;
  if (!succes) {
    throw new Error('Échec simulé de l\'appel webhook sortant');
  }
  console.log(`[WEBHOOK SORTANT] Inscription #${inscription.id} envoyée au système externe`);
  return true;
}

/**
 * Réessaie l'appel jusqu'à maxTentatives fois avant d'abandonner.
 * On attend un petit peu plus longtemps à chaque nouvelle tentative
 * (backoff simple) pour ne pas spammer le service externe s'il est en difficulté.
 */
async function envoyerAvecRetry(inscription, maxTentatives = 3) {
  for (let tentative = 1; tentative <= maxTentatives; tentative++) {
    try {
      await appelerServiceExterneMock(inscription);
      return { succes: true, tentatives: tentative };
    } catch (err) {
      console.warn(`[RETRY] Tentative ${tentative}/${maxTentatives} échouée : ${err.message}`);
      if (tentative === maxTentatives) {
        return { succes: false, tentatives: tentative };
      }
      await new Promise((r) => setTimeout(r, 100 * tentative));
    }
  }
}

module.exports = { envoyerAvecRetry, appelerServiceExterneMock };
