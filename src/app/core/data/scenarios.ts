import { LimbRole, Scenario } from '../models/driving.model';

const active = (text: string): LimbRole => ({ text, active: true });
const passive = (text: string): LimbRole => ({ text, active: false });

export const SCENARIOS: readonly Scenario[] = [
  {
    name: 'Démarrage',
    initial: {
      clutch: 0,
      brake: 0.6,
      gas: 0,
      leftFoot: 0,
      rightFoot: 0,
      hand: 0,
      leverX: 1,
      leverY: 0,
      speed: 0,
      freeRpm: 850,
    },
    steps: [
      {
        title: 'Débrayer à fond',
        description:
          "Moteur en marche, contrôles visuels faits. Le pied gauche enfonce l'embrayage jusqu'au plancher : le moteur est séparé des roues.",
        speech: 'Je débraye à fond.',
        duration: 1.2,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: passive('Tient le frein'),
          hand: passive('Au volant'),
        },
        moves: {
          leftFoot: [{ from: 0, to: 0.35, value: 1 }],
          clutch: [{ from: 0.4, to: 0.95, value: 1 }],
        },
      },
      {
        title: 'Passer la 1re',
        description: "Embrayage au plancher, la main pousse le levier à gauche puis vers l'avant.",
        speech: 'Je passe la première.',
        duration: 1.3,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('Point mort vers 1re'),
        },
        moves: {
          hand: [{ from: 0, to: 0.35, value: 1 }],
          leverX: [{ from: 0.4, to: 0.6, value: 0 }],
          leverY: [{ from: 0.65, to: 0.9, value: -1 }],
        },
      },
      {
        title: 'Un léger filet de gaz',
        description:
          "Le pied droit quitte le frein et effleure l'accélérateur. Le régime monte vers 1 500 tr/min et ne bouge plus.",
        speech: 'Je mets un filet de gaz.',
        duration: 1.3,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: active('Du frein aux gaz'),
          hand: passive('Revient au volant'),
        },
        moves: {
          brake: [{ from: 0, to: 0.25, value: 0 }],
          rightFoot: [{ from: 0.25, to: 0.6, value: 1 }],
          gas: [{ from: 0.65, to: 0.95, value: 0.18 }],
          freeRpm: [{ from: 0.65, to: 1, value: 1500 }],
          hand: [{ from: 0.2, to: 0.7, value: 0 }],
        },
      },
      {
        title: 'Remonter au point de patinage',
        description:
          "Le pied gauche remonte lentement, puis s'arrête dès que la voiture veut avancer : les disques commencent à se toucher.",
        speech: "Je remonte jusqu'au point de patinage.",
        duration: 1.5,
        roles: {
          leftFoot: active('Remonte doucement'),
          rightFoot: passive('Garde le filet de gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.9, value: 0.5 }],
          speed: [{ from: 0.85, to: 1, value: 1 }],
        },
      },
      {
        title: 'Tenir le patinage',
        description:
          "Rien ne bouge dans les pieds. La voiture prend de la vitesse pendant que les disques glissent l'un sur l'autre.",
        speech: 'Je tiens le patinage, la voiture avance.',
        duration: 1.8,
        roles: {
          leftFoot: active('Immobile, à mi-course'),
          rightFoot: active('Gaz constants'),
          hand: passive('Au volant'),
        },
        moves: {
          speed: [{ from: 0, to: 1, value: 8 }],
        },
      },
      {
        title: "Relâcher complètement l'embrayage",
        description:
          'La voiture roule : le pied gauche finit de remonter en douceur, puis va sur le repose-pied. Le moteur entraîne directement les roues.',
        speech: "J'embraye complètement.",
        duration: 1.8,
        roles: {
          leftFoot: active('Relâche, puis repose-pied'),
          rightFoot: passive('Accompagne aux gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.65, value: 0 }],
          gas: [{ from: 0.2, to: 0.8, value: 0.26 }],
          speed: [{ from: 0, to: 1, value: 12 }],
          leftFoot: [{ from: 0.72, to: 1, value: 0 }],
        },
      },
    ],
  },
  {
    name: 'Accélération 1re, 2e, 3e',
    initial: {
      clutch: 0,
      brake: 0,
      gas: 0.25,
      leftFoot: 0,
      rightFoot: 1,
      hand: 0,
      leverX: 0,
      leverY: -1,
      speed: 10,
      freeRpm: 1500,
    },
    steps: [
      {
        title: 'Accélérer en 1re',
        description:
          'Vers 2 500 tr/min, le moteur réclame le rapport supérieur. Le pied gauche se place, la main se rapproche du levier.',
        speech: "J'accélère en première.",
        duration: 2,
        roles: {
          leftFoot: passive('Se prépare'),
          rightFoot: active('Accélère'),
          hand: passive('Se prépare'),
        },
        moves: {
          gas: [{ from: 0, to: 0.3, value: 0.5 }],
          speed: [{ from: 0, to: 1, value: 20 }],
          leftFoot: [{ from: 0.65, to: 1, value: 1 }],
          hand: [{ from: 0.7, to: 1, value: 1 }],
          freeRpm: [{ from: 0, to: 1, value: 2600 }],
        },
      },
      {
        title: 'Lâcher les gaz et débrayer',
        description:
          'Les deux pieds se croisent en même temps : le droit remonte, le gauche descend au plancher.',
        speech: 'Je lâche les gaz et je débraye.',
        duration: 0.8,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: active('Lâche les gaz'),
          hand: passive('Posée sur le levier'),
        },
        moves: {
          gas: [{ from: 0, to: 0.6, value: 0 }],
          clutch: [{ from: 0.1, to: 0.9, value: 1 }],
          freeRpm: [{ from: 0.3, to: 1, value: 2100 }],
        },
      },
      {
        title: 'Passer la 2e',
        description: 'Le levier descend tout droit, en restant dans la colonne de gauche.',
        speech: 'Je passe la deuxième.',
        duration: 0.8,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Gaz lâchés'),
          hand: active('1re vers 2e'),
        },
        moves: {
          leverY: [{ from: 0.1, to: 0.8, value: 1 }],
          freeRpm: [{ from: 0, to: 1, value: 1500 }],
          speed: [{ from: 0, to: 1, value: 19.5 }],
        },
      },
      {
        title: 'Embrayer et reprendre les gaz',
        description:
          "Les pieds se croisent dans l'autre sens : le gauche remonte sans à-coup, le droit redonne des gaz.",
        speech: "J'embraye et je reprends les gaz.",
        duration: 1.4,
        roles: {
          leftFoot: active('Relâche en douceur'),
          rightFoot: active('Reprend les gaz'),
          hand: passive('Revient au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.75, value: 0 }],
          gas: [{ from: 0.25, to: 0.85, value: 0.3 }],
          speed: [{ from: 0.3, to: 1, value: 22 }],
          hand: [{ from: 0.3, to: 0.75, value: 0 }],
          leftFoot: [{ from: 0.8, to: 1, value: 0 }],
        },
      },
      {
        title: 'Accélérer en 2e',
        description:
          "Même signal que tout à l'heure : le régime remonte, le pied gauche et la main se préparent.",
        speech: "J'accélère en deuxième.",
        duration: 2.2,
        roles: {
          leftFoot: passive('Se prépare'),
          rightFoot: active('Accélère'),
          hand: passive('Se prépare'),
        },
        moves: {
          gas: [{ from: 0, to: 0.3, value: 0.5 }],
          speed: [{ from: 0, to: 1, value: 38 }],
          leftFoot: [{ from: 0.65, to: 1, value: 1 }],
          hand: [{ from: 0.7, to: 1, value: 1 }],
          freeRpm: [{ from: 0, to: 1, value: 2700 }],
        },
      },
      {
        title: 'Lâcher les gaz et débrayer',
        description:
          'Le même croisement : gaz lâchés, embrayage au plancher. Le levier attend encore.',
        speech: 'Je lâche les gaz et je débraye.',
        duration: 0.8,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: active('Lâche les gaz'),
          hand: passive('Posée sur le levier'),
        },
        moves: {
          gas: [{ from: 0, to: 0.6, value: 0 }],
          clutch: [{ from: 0.1, to: 0.9, value: 1 }],
          freeRpm: [{ from: 0.3, to: 1, value: 2300 }],
        },
      },
      {
        title: 'Passer la 3e',
        description:
          'Le levier revient au point mort, glisse vers le centre, puis monte. Sans forcer : le ressort le ramène de lui-même au milieu.',
        speech: 'Je passe la troisième.',
        duration: 1,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Gaz lâchés'),
          hand: active('2e vers 3e'),
        },
        moves: {
          leverY: [
            { from: 0.05, to: 0.35, value: 0 },
            { from: 0.6, to: 0.9, value: -1 },
          ],
          leverX: [{ from: 0.35, to: 0.6, value: 1 }],
          freeRpm: [{ from: 0, to: 1, value: 1850 }],
          speed: [{ from: 0, to: 1, value: 37.5 }],
        },
      },
      {
        title: 'Embrayer et reprendre les gaz',
        description:
          "L'embrayage remonte pendant que les gaz reviennent. Plus le rapport est élevé, moins l'à-coup se sent.",
        speech: "J'embraye et je reprends les gaz.",
        duration: 1.4,
        roles: {
          leftFoot: active('Relâche en douceur'),
          rightFoot: active('Reprend les gaz'),
          hand: passive('Revient au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.7, value: 0 }],
          gas: [{ from: 0.25, to: 0.85, value: 0.35 }],
          speed: [{ from: 0.3, to: 1, value: 41 }],
          hand: [{ from: 0.3, to: 0.75, value: 0 }],
          leftFoot: [{ from: 0.78, to: 1, value: 0 }],
        },
      },
      {
        title: 'Rouler en 3e',
        description:
          'Le pied gauche est au repos, jamais posé sur la pédale. La main est revenue au volant.',
        speech: 'Je roule en troisième.',
        duration: 1.6,
        roles: {
          leftFoot: passive('Sur le repose-pied'),
          rightFoot: active('Accélère, puis stabilise'),
          hand: passive('Au volant'),
        },
        moves: {
          speed: [{ from: 0, to: 1, value: 48 }],
          gas: [
            { from: 0, to: 0.4, value: 0.42 },
            { from: 0.6, to: 1, value: 0.25 },
          ],
        },
      },
    ],
  },
  {
    name: 'Décélération et arrêt',
    initial: {
      clutch: 0,
      brake: 0,
      gas: 0.25,
      leftFoot: 0,
      rightFoot: 1,
      hand: 0,
      leverX: 1,
      leverY: -1,
      speed: 50,
      freeRpm: 2400,
    },
    steps: [
      {
        title: "Lâcher l'accélérateur",
        description:
          'Le pied droit quitte les gaz et passe au-dessus du frein. Embrayage relâché, le moteur retient déjà la voiture.',
        speech: "Je lâche l'accélérateur.",
        duration: 1.2,
        roles: {
          leftFoot: passive('Sur le repose-pied'),
          rightFoot: active('Des gaz au frein'),
          hand: passive('Au volant'),
        },
        moves: {
          gas: [{ from: 0, to: 0.35, value: 0 }],
          rightFoot: [{ from: 0.4, to: 0.9, value: 0 }],
          speed: [{ from: 0.2, to: 1, value: 47 }],
        },
      },
      {
        title: 'Freiner, embrayage relâché',
        description:
          'Le frein est progressif. On ne débraie pas encore : le moteur aide à ralentir tant que le régime reste suffisant.',
        speech: 'Je freine, sans débrayer.',
        duration: 2,
        roles: {
          leftFoot: passive('Se prépare'),
          rightFoot: active('Freine progressivement'),
          hand: passive('Se prépare'),
        },
        moves: {
          brake: [{ from: 0, to: 0.4, value: 0.45 }],
          speed: [{ from: 0.1, to: 1, value: 27 }],
          leftFoot: [{ from: 0.65, to: 1, value: 1 }],
          hand: [{ from: 0.7, to: 1, value: 1 }],
          freeRpm: [{ from: 0, to: 1, value: 1300 }],
        },
      },
      {
        title: 'Débrayer avant le sous-régime',
        description:
          'Vers 1 200 tr/min en 3e, le pied gauche va au plancher. Le pied droit ne quitte pas le frein.',
        speech: 'Je débraye.',
        duration: 0.9,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: passive('Allège le frein'),
          hand: passive('Posée sur le levier'),
        },
        moves: {
          clutch: [{ from: 0.05, to: 0.85, value: 1 }],
          brake: [{ from: 0, to: 0.6, value: 0.25 }],
          speed: [{ from: 0, to: 1, value: 24 }],
          freeRpm: [{ from: 0.2, to: 1, value: 1000 }],
        },
      },
      {
        title: 'Rétrograder en 2e',
        description: 'Le levier passe par le point mort, se tire vers la gauche, puis descend.',
        speech: 'Je rétrograde en deuxième.',
        duration: 1,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Frein léger'),
          hand: active('3e vers 2e'),
        },
        moves: {
          leverY: [
            { from: 0.05, to: 0.35, value: 0 },
            { from: 0.6, to: 0.9, value: 1 },
          ],
          leverX: [{ from: 0.35, to: 0.6, value: 0 }],
          speed: [{ from: 0, to: 1, value: 22 }],
        },
      },
      {
        title: "Relâcher l'embrayage en douceur",
        description:
          "La 2e fait remonter le régime : une remontée lente du pied gauche évite l'à-coup. Si l'arrêt est tout proche, on peut sauter ce rétrogradage.",
        speech: "J'embraye en douceur.",
        duration: 1.6,
        roles: {
          leftFoot: active('Relâche lentement'),
          rightFoot: passive('Frein léger'),
          hand: passive('Revient au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.85, value: 0 }],
          speed: [{ from: 0, to: 1, value: 19 }],
          hand: [{ from: 0.3, to: 0.7, value: 0 }],
        },
      },
      {
        title: "Freiner jusqu'à l'arrêt proche",
        description: 'Le frein fait le travail. Le pied gauche reste prêt, au-dessus de la pédale.',
        speech: 'Je freine encore.',
        duration: 1.5,
        roles: {
          leftFoot: passive('Prêt, sans appuyer'),
          rightFoot: active('Freine'),
          hand: passive('Au volant'),
        },
        moves: {
          brake: [{ from: 0, to: 0.4, value: 0.5 }],
          speed: [{ from: 0, to: 1, value: 13 }],
          freeRpm: [{ from: 0, to: 1, value: 900 }],
        },
      },
      {
        title: 'Débrayer juste avant de caler',
        description:
          "Vers 900 tr/min, l'embrayage descend au plancher : la voiture finit de s'arrêter sans caler. Le frein se relâche un peu sur la fin.",
        speech: 'Je débraye avant de caler.',
        duration: 1.5,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: active("Freine jusqu'à l'arrêt"),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.35, value: 1 }],
          speed: [{ from: 0, to: 0.9, value: 0 }],
          brake: [{ from: 0.6, to: 0.95, value: 0.35 }],
          freeRpm: [{ from: 0.2, to: 0.6, value: 850 }],
        },
      },
      {
        title: 'Passer au point mort',
        description:
          'Voiture arrêtée, embrayage toujours enfoncé, la main ramène le levier au centre.',
        speech: 'Je passe au point mort.',
        duration: 1.3,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('2e vers point mort'),
        },
        moves: {
          hand: [{ from: 0, to: 0.35, value: 1 }],
          leverY: [{ from: 0.4, to: 0.65, value: 0 }],
          leverX: [{ from: 0.65, to: 0.9, value: 1 }],
        },
      },
      {
        title: "Relâcher l'embrayage",
        description:
          'Au point mort, le pied gauche peut se reposer. Le pied droit garde le frein, ou le frein à main prend le relais.',
        speech: "Je relâche l'embrayage.",
        duration: 1.4,
        roles: {
          leftFoot: active('Relâche, puis repose-pied'),
          rightFoot: passive('Tient le frein'),
          hand: passive('Revient au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.55, value: 0 }],
          leftFoot: [{ from: 0.65, to: 1, value: 0 }],
          hand: [{ from: 0.2, to: 0.7, value: 0 }],
        },
      },
    ],
  },
];
