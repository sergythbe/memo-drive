# Memo Drive

Lecteur interactif pour mémoriser l'enchaînement des gestes en boîte de vitesses manuelle : pied gauche, pied droit et main droite.

## Fonctionnalités

- Quatre scénarios : démarrage, accélération de la 1re à la 3e, décélération et arrêt, ralentissement en circulation puis reprise jusqu'en 4e
- Pédales, pieds, main et grille en H animés de façon synchronisée
- Lecture, pause, étape par étape, barre de progression, vitesses de 0,25x à 1x
- Son du moteur synthétisé selon le régime affiché
- Voix française qui annonce chaque geste

Clavier : `Espace` pour lire ou mettre en pause, `←` et `→` pour changer d'étape.

## Stack

Angular 22 (composants standalone, signals, lazy loading), TypeScript, SVG, Web Audio API, Web Speech API, Vitest.

## Démarrer

Node.js 22.22.3 ou plus récent dans la branche 22, ou 24.15 et plus.

```bash
npm install
npm start      # http://localhost:4200
npm test
npm run build
```

## Architecture

```
src/app/
├── core/
│   ├── models/       types du domaine
│   ├── data/         les scénarios, décrits en données
│   ├── simulation/   calcul de l'état à un instant donné (fonctions pures, testées)
│   └── services/     son du moteur et voix
└── features/player/
    ├── player.store.ts   état du lecteur (signals)
    ├── player.*          page
    └── components/       pédales, levier, rôles, barre de progression
```

L'affichage se déduit entièrement du scénario et de l'instant courant : `stateAt(timeline, time)`. On peut donc avancer, reculer ou ralentir sans gérer d'état intermédiaire.

Pour ajouter un scénario, il suffit de compléter `core/data/scenarios.ts`. Les tests vérifient alors que le levier ne bouge qu'embrayage enfoncé et que le moteur ne cale pas.

## Limite

Cet outil aide à mémoriser l'ordre des gestes. Il ne remplace pas la pratique avec un moniteur ou un accompagnateur. Les vitesses et régimes affichés sont des exemples.
