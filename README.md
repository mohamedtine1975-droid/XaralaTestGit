# Test technique Full-Stack — Xarala

**Candidat** : Mohamed Dieye Tine
**Profil** : Étudiant en L2 Génie Logiciel / BTS 2 IG, en cours d'apprentissage de Next.js et découvrant Django/DRF.

## Structure du rendu

```
partie-a-webhook-paiement/       → Partie A (obligatoire)
partie-b2-inscriptions/          → Partie B, scénario B2 (choisi)
PARTIE_C_reflexion_systeme.md    → Partie C (obligatoire)
```

## Arbitrages assumés

- **Stack Node.js/Express plutôt que Django** : le sujet accepte explicitement Node/Next comme alternative en Partie A. J'ai gardé la même stack pour la Partie B afin de rester cohérent et de ne pas perdre de temps à changer d'écosystème en cours de test.
- **Scénario B2 plutôt que B1** : j'ai choisi la Partie B2 (API backend) plutôt que B1 (page Next.js) car je découvre encore le framework Next.js et l'App Router. J'ai préféré rendre un backend solide et bien testé plutôt qu'une page Next.js bâclée par manque de maîtrise du framework. Je suis en train de me former sur Next.js en parallèle pour la suite (voir plan de révision personnel, hors de ce rendu).
- **JavaScript plutôt que TypeScript côté backend** : je suis encore en apprentissage de TypeScript, j'ai préféré du JavaScript simple et fiable pour garantir un code que je maîtrise et peux justifier entièrement.
- **Stockage en mémoire plutôt qu'une vraie base de données** : choix pour rester dans le temps imparti (3h par partie). Documenté dans chaque README de partie, avec ce que je ferais avec plus de temps.

## Transparence sur l'usage de l'IA

Conformément à la consigne du test, je suis transparent sur mon usage de l'IA :

J'ai utilisé Claude (Anthropic) pour m'aider à structurer et rédiger une large partie du code de ce rendu, sous ma direction et mes choix de conception (stack, arbitrages, scénario B choisi, gestion des cas limites). Étant en L2 et encore en apprentissage de Node.js/Express et de Next.js, je n'aurais pas pu produire un rendu de cette qualité seul dans le temps imparti sans cette aide.

Ce que j'ai fait moi-même :
- Le choix de la stack et des arbitrages (Node plutôt que Django, B2 plutôt que B1, JS plutôt que TS)
- La lecture et la compréhension du sujet et de la grille d'évaluation
- La rédaction de la Partie C (réflexion système), avec l'aide de l'IA pour structurer mes réponses
- La relecture du code produit — je suis en mesure d'expliquer et de justifier chaque fichier

Ce que l'IA a produit sous ma supervision :
- La structure des projets (Partie A et B2)
- Le code des contrôleurs, de la validation, de la logique d'idempotence/signature/anti-doublon
- Les tests automatisés

Je suis conscient que je dois maintenant approfondir ma compréhension de ce code (notamment Server/Client Components Next.js, patterns Express avancés) pour être pleinement autonome — c'est un travail que j'ai déjà commencé en parallèle de ce test.

## Lancement rapide

```bash
cd partie-a-webhook-paiement && npm install && npm test
cd ../partie-b2-inscriptions && npm install && npm test
```
