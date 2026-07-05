function estEmailValide(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Format attendu : +221 suivi de 9 chiffres (ex: +221771234567)
function estTelephoneSenegalaisValide(tel) {
  return typeof tel === 'string' && /^\+221\d{9}$/.test(tel);
}

function validerInscription(data) {
  const erreurs = [];

  if (!data.name || data.name.trim().length < 2) {
    erreurs.push('Le nom est requis (2 caractères minimum)');
  }
  if (!estEmailValide(data.email)) {
    erreurs.push('Email invalide');
  }
  if (!estTelephoneSenegalaisValide(data.phone_whatsapp)) {
    erreurs.push('Téléphone invalide, format attendu : +221XXXXXXXXX');
  }
  if (!data.city || data.city.trim().length < 2) {
    erreurs.push('La ville est requise');
  }

  return erreurs;
}

module.exports = { validerInscription, estEmailValide, estTelephoneSenegalaisValide };
