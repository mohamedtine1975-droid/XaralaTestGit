# Partie B2 — API d'inscription anti-doublons

## Installation et lancement

```bash
npm install
npm start        # démarre le serveur sur http://localhost:3002
npm test         # lance les tests
```

## Choix techniques

- **Stack** : Node.js + Express (même choix qu'en Partie A, pour rester cohérent et réutiliser les mêmes patterns).
- **Validation** : regex simple pour l'email et pour le format `+221XXXXXXXXX` (téléphone sénégalais).
- **Anti-doublon** : recherche par email OU téléphone avant insertion. Si un doublon est trouvé, je réponds `200` avec l'inscription existante plutôt qu'une erreur — l'utilisateur qui s'inscrit deux fois par erreur n'a pas à voir un message d'échec.
- **Anti-abus** :
  - Rate limiting simple (`express-rate-limit`) : 10 requêtes par minute par IP.
  - Honeypot : un champ caché `website` que seul un bot remplirait automatiquement. S'il est rempli, on répond comme si tout allait bien (pour ne pas indiquer au bot qu'il a été détecté) mais on n'enregistre rien.
- **Webhook sortant** : envoi simulé vers un système d'automatisation externe, avec 3 tentatives et un petit délai croissant entre chaque tentative (backoff simple) en cas d'échec.

## Ce que je ferais avec plus de temps

- Un vrai rate limiting distribué (Redis) plutôt qu'en mémoire, pour que ça fonctionne avec plusieurs serveurs.
- Une protection anti-bot plus robuste (reCAPTCHA ou équivalent) en complément du honeypot.
- Une vraie file d'attente pour les webhooks sortants plutôt qu'un retry synchrone dans la requête.
- Passer le stockage sur une vraie base de données avec contraintes d'unicité.

## Transparence IA

Voir le README global à la racine du dossier rendu.
