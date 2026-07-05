const express = require('express');
const { traiterWebhookPaiement } = require('./webhookController');

const app = express();
app.use(express.json());

app.post('/webhooks/payment', traiterWebhookPaiement);

module.exports = app;
