const app = require('./src/app');

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Serveur inscriptions démarré sur http://localhost:${PORT}`);
});
