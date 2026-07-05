const app = require('./src/app');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Serveur webhook paiement démarré sur http://localhost:${PORT}`);
});
