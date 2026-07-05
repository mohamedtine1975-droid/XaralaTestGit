# Partie C — Réflexion système

## 1. Diagnostic : « j'ai payé mais je n'ai pas accès au cours »

Ma démarche, dans l'ordre :

1. **Identifier la commande** : je demande à l'utilisateur son email ou son numéro de commande, et je retrouve la commande correspondante dans la base.
2. **Vérifier le statut de la commande** : est-elle `pending`, `paid`, ou `failed` ? Si elle est déjà `paid`, le problème n'est pas le paiement mais la livraison de l'accès (bug côté activation de compte).
3. **Vérifier si le webhook a bien été reçu** : je consulte les logs / la table `PaymentEvent` pour voir si un événement existe avec le bon `order_id` ou `transaction_id`. Si rien n'existe, le webhook n'est jamais arrivé (problème réseau, mauvaise URL configurée côté agrégateur).
4. **Vérifier côté agrégateur** : je regarde le tableau de bord Wave/Orange Money/Bictorys pour voir si la transaction est bien marquée "réussie" de leur côté. Si oui mais que rien n'est arrivé chez nous, le problème vient de la livraison du webhook (souci réseau, endpoint down au moment de l'envoi).
5. **Vérifier les anomalies détectées** : si un événement existe mais avec un statut "anomalie" (montant incohérent, signature invalide), je regarde pourquoi — bug de calcul du prix, timestamp mal formé, secret désynchronisé.
6. **Reproduire en environnement de test** : je rejoue manuellement le même webhook (avec les vraies données) sur l'environnement de staging pour voir où ça bloque précisément.
7. **Corriger et débloquer manuellement** : si le diagnostic confirme que le paiement est bien passé, je débloque manuellement l'accès de l'utilisateur en attendant le correctif, pour ne pas le pénaliser.

## 2. Performance : 3 leviers pour qu'une page Next.js charge vite en 3G

1. **Rendu statique (SSG/ISR)** : générer la page à l'avance plutôt qu'à chaque requête. Ça élimine le temps de calcul serveur et réduit fortement le délai avant que le premier octet arrive (TTFB), ce qui compte double sur une connexion lente.
2. **Optimisation des images** : `next/image` avec redimensionnement automatique, formats modernes (WebP/AVIF) et lazy loading. Sur mobile en 3G, les images sont souvent la plus grosse partie du poids d'une page.
3. **Minimiser le JavaScript envoyé au navigateur** : utiliser les Server Components par défaut (App Router), ne charger du JS côté client que pour les éléments réellement interactifs. Moins de JS à télécharger et exécuter = affichage plus rapide sur un téléphone avec un processeur modeste et un réseau lent.

## 3. Qualité : stratégie de tests pour une petite équipe (2 devs, sans QA dédié)

Avec 2 devs et sans QA, il faut être réaliste et prioriser plutôt que viser une couverture à 100% :

- **Tests automatisés uniquement sur les chemins critiques** : tout ce qui touche à l'argent (paiement, commandes) et aux données sensibles (comptes utilisateurs). C'est là que les bugs coûtent le plus cher.
- **Revue de code croisée systématique** entre les deux devs avant tout merge — ça remplace en partie l'absence de QA.
- **Tests manuels exploratoires rapides** avant chaque mise en production, sur les parcours les plus utilisés (inscription, paiement, accès au cours).
- **Monitoring et alerting en production** (ex: Sentry pour les erreurs, logs structurés) pour détecter vite ce qui n'a pas été testé, plutôt que d'essayer de tout prévoir à l'avance.

Le curseur : je mets l'effort de test là où une erreur coûte cher (paiement) et j'accepte moins de couverture sur ce qui est facilement réversible (un texte mal affiché, par exemple).

## 4. Dette technique : un raccourci acceptable et son signal de remboursement

**Exemple de raccourci acceptable** : stocker les événements de paiement (`PaymentEvent`) sans système de file d'attente (queue) dédié, en traitant chaque webhook de façon synchrone directement dans l'endpoint — au lieu de mettre en place un vrai système de queue (RabbitMQ, BullMQ) avec retry automatique et traitement asynchrone.

**Signal qu'il faut le rembourser** : si le volume de paiements augmente au point que le traitement synchrone commence à faire ralentir les réponses au webhook (l'agrégateur a souvent un timeout court, ex: 5-10 secondes), ou si on constate des pertes de webhooks lors de pics de trafic (ex: lancement de la billetterie JOJ Dakar 2026) — c'est le signal qu'il faut passer à un vrai système de queue asynchrone.
