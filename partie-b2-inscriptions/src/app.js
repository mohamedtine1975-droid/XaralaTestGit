const express = require('express');
const rateLimit = require('express-rate-limit');
const { creerInscription } = require('./registrationController');

const app = express();
app.use(express.json());

/**
 * Anti-abus simple : on limite à 10 inscriptions par minute par adresse IP.
 * Ça ne bloque pas un vrai pic de trafic légitime (une pub qui buzz, avec
 * plein de gens différents), mais ça ralentit un bot qui spamme depuis
 * une seule et même IP.
 */
const limiteur = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { erreur: 'Trop de tentatives, réessayez dans une minute' },
});

app.post('/registrations', limiteur, creerInscription);

module.exports = app;
