# Partie A — Webhook de paiement fiable

## Installation et lancement

```bash
npm install
npm start        # démarre le serveur sur http://localhost:3001
npm test         # lance les tests
```

## Choix techniques

- **Stack** : Node.js + Express, en JavaScript (pas TypeScript). Choix assumé : je découvre encore Next.js/TypeScript, donc j'ai préféré du JavaScript simple et fiable dans le temps imparti plutôt que du code TypeScript que je maîtriserais moins bien. Le sujet autorise explicitement Node/Next en alternative à Django.
- **Stockage** : en mémoire (`Map`), pas de vraie base de données, pour rester simple sur 3h. En vrai projet : PostgreSQL avec une contrainte `UNIQUE` sur `transaction_id`, qui bloquerait un doublon même en cas de bug côté code (sécurité en plus, pas juste "au cas où").
- **Signature** : HMAC-SHA256 avec un secret partagé, comparaison avec `crypto.timingSafeEqual` pour éviter les attaques par mesure de temps.
- **Idempotence** : on garde en mémoire tous les `transaction_id` déjà traités. Si le même arrive une 2e fois, on répond `200` sans rien refaire (pas de double livraison).
- **Cohérence du montant** : si le montant reçu ne correspond pas à celui de la commande, je trace l'anomalie mais je réponds `200` (volontairement) : rejouer le webhook ne réparera jamais une incohérence toute seule, ça doit être vérifié à la main. Répondre une erreur ferait juste rejouer indéfiniment un webhook cassé pour rien.
- **Codes HTTP** :
  - `200` : traité avec succès, déjà traité (idempotence), ou anomalie tracée (volontaire, voir ci-dessus)
  - `401` : signature invalide (inutile de rejouer, ça ne deviendra jamais valide)
  - `404` : commande introuvable
  - `400` : champs manquants ou statut inconnu

## Ce que je ferais avec plus de temps

- Passer le stockage sur une vraie base (PostgreSQL) avec contrainte d'unicité au niveau DB.
- Ajouter une vraie file d'attente (queue) pour traiter la livraison de façon asynchrone plutôt que dans la requête HTTP elle-même.
- Ajouter un système de "dead letter" pour les anomalies détectées, avec une alerte automatique plutôt qu'un simple `console.error`.
- Réécrire en TypeScript une fois que je serai plus à l'aise avec, pour le typage des payloads.

## Transparence IA

Voir le README global à la racine du dossier rendu.
