import { Scenario } from '../models/driving.model';
import { active, passive } from './roles';

export const SITUATIONS: readonly Scenario[] = [
  {
    name: 'Côte, frein à main',
    road: { slope: 10 },
    initial: { brake: 0.5, handbrake: 1, leverX: 1, freeRpm: 850 },
    steps: [
      {
        title: 'Débrayer à fond',
        description:
          'Voiture arrêtée en côte, frein à main serré, moteur en marche. Le pied gauche va au plancher.',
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
        description: 'La voiture est retenue par le frein à main : tu peux prendre ton temps.',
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
        title: 'Passer aux gaz, main sur le frein à main',
        description:
          'Le pied droit quitte le frein et donne un peu plus de gaz que sur le plat, vers 1 900 tr/min. La main saisit le frein à main sans le desserrer.',
        speech: 'Je mets les gaz, la main sur le frein à main.',
        duration: 1.7,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: active('Du frein aux gaz'),
          hand: active('Saisit le frein à main'),
        },
        moves: {
          brake: [{ from: 0, to: 0.2, value: 0 }],
          rightFoot: [{ from: 0.2, to: 0.5, value: 1 }],
          gas: [{ from: 0.55, to: 0.9, value: 0.3 }],
          freeRpm: [{ from: 0.55, to: 1, value: 1900 }],
          hand: [{ from: 0, to: 0.35, value: 0 }],
          handbrakeHand: [{ from: 0.3, to: 0.7, value: 1 }],
        },
      },
      {
        title: 'Chercher le point de patinage',
        description:
          "Remonte lentement la pédale. Le régime baisse et l'avant de la voiture se soulève légèrement : elle pousse contre le frein à main.",
        speech: "Je remonte jusqu'au point de patinage.",
        duration: 1.8,
        roles: {
          leftFoot: active('Remonte doucement'),
          rightFoot: passive('Garde les gaz'),
          hand: passive('Tient le frein à main'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.9, value: 0.5 }],
          freeRpm: [{ from: 0.6, to: 1, value: 1550 }],
        },
      },
      {
        title: 'Desserrer sans bouger les pieds',
        description:
          "C'est le moment clé : les deux pieds restent figés pendant que la main desserre. Le patinage retient la voiture, elle ne recule pas.",
        speech: 'Pieds immobiles, je desserre le frein à main.',
        duration: 1.6,
        roles: {
          leftFoot: active('Immobile, à mi-course'),
          rightFoot: active('Immobile, gaz constants'),
          hand: active('Desserre'),
        },
        moves: {
          handbrake: [{ from: 0.15, to: 0.6, value: 0 }],
          speed: [{ from: 0.75, to: 1, value: 1 }],
        },
      },
      {
        title: 'Ajouter des gaz',
        description:
          'La voiture avance. Le pied droit accompagne, le pied gauche tient encore le patinage, la main revient au volant.',
        speech: "J'ajoute des gaz, la voiture monte.",
        duration: 2,
        roles: {
          leftFoot: active('Tient le patinage'),
          rightFoot: active('Ajoute des gaz'),
          hand: passive('Revient au volant'),
        },
        moves: {
          gas: [{ from: 0, to: 0.6, value: 0.42 }],
          freeRpm: [{ from: 0, to: 0.6, value: 1750 }],
          speed: [{ from: 0, to: 1, value: 9 }],
          handbrakeHand: [{ from: 0, to: 0.4, value: 0 }],
        },
      },
      {
        title: "Relâcher complètement l'embrayage",
        description:
          "Une fois lancée, la voiture n'a plus besoin du patinage. Garde des gaz : dans la montée, elle ralentit vite.",
        speech: "J'embraye complètement.",
        duration: 1.8,
        roles: {
          leftFoot: active('Relâche, puis repose-pied'),
          rightFoot: passive('Garde des gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.65, value: 0 }],
          speed: [{ from: 0, to: 1, value: 14 }],
          leftFoot: [{ from: 0.72, to: 1, value: 0 }],
        },
      },
    ],
  },
  {
    name: 'Côte, frein au pied',
    road: { slope: 4 },
    initial: { brake: 0.5, leverX: 1, freeRpm: 850 },
    steps: [
      {
        title: 'Débrayer à fond',
        description:
          'Pente douce, par exemple à un feu. Le pied droit retient la voiture, sans frein à main.',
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
        description: 'Le pied droit ne quitte pas le frein.',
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
        title: 'Patinage, pied sur le frein',
        description:
          "Remonte l'embrayage très lentement. Arrête-toi dès que le régime baisse un peu et que l'avant se soulève. Trop haut, le moteur cale.",
        speech: 'Je cherche le patinage, le frein toujours enfoncé.',
        duration: 2,
        roles: {
          leftFoot: active('Remonte doucement'),
          rightFoot: passive('Tient le frein'),
          hand: passive('Revient au volant'),
        },
        moves: {
          hand: [{ from: 0.1, to: 0.4, value: 0 }],
          clutch: [{ from: 0, to: 0.9, value: 0.5 }],
          freeRpm: [{ from: 0.6, to: 1, value: 800 }],
        },
      },
      {
        title: 'Quitter le frein',
        description:
          'Le pied gauche ne bouge surtout pas : le patinage retient la voiture pendant que le pied droit passe aux gaz.',
        speech: 'Pied gauche immobile, je quitte le frein.',
        duration: 1.1,
        roles: {
          leftFoot: active('Immobile, à mi-course'),
          rightFoot: active('Du frein aux gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          brake: [{ from: 0, to: 0.35, value: 0 }],
          rightFoot: [{ from: 0.35, to: 0.9, value: 1 }],
          speed: [{ from: 0.7, to: 1, value: 1 }],
        },
      },
      {
        title: 'Ajouter un filet de gaz',
        description:
          "Des gaz tout de suite, en douceur, avant que le moteur ne s'essouffle. La voiture monte.",
        speech: "J'ajoute un peu de gaz.",
        duration: 1.8,
        roles: {
          leftFoot: active('Tient le patinage'),
          rightFoot: active('Ajoute des gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          gas: [{ from: 0, to: 0.4, value: 0.28 }],
          freeRpm: [{ from: 0, to: 0.4, value: 1600 }],
          speed: [{ from: 0, to: 1, value: 8 }],
        },
      },
      {
        title: "Relâcher complètement l'embrayage",
        description:
          'La voiture est lancée, le pied gauche finit de remonter. Si elle recule ou si la pente est forte, préfère la méthode du frein à main.',
        speech: "J'embraye complètement.",
        duration: 1.8,
        roles: {
          leftFoot: active('Relâche, puis repose-pied'),
          rightFoot: passive('Garde des gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.65, value: 0 }],
          speed: [{ from: 0, to: 1, value: 13 }],
          leftFoot: [{ from: 0.72, to: 1, value: 0 }],
        },
      },
    ],
  },
  {
    name: "Freinage d'urgence",
    road: { slope: 0, leadGap: 28 },
    initial: {
      gas: 0.25,
      rightFoot: 1,
      leverX: 1,
      leverY: -1,
      speed: 50,
      leadSpeed: 50,
      freeRpm: 2400,
    },
    steps: [
      {
        title: 'Voir et réagir',
        description:
          "À 50 km/h, la voiture parcourt environ 14 m par seconde avant même que tes pieds ne bougent. D'où l'intérêt de garder ses distances.",
        speech: 'Ça freine fort devant !',
        duration: 1.2,
        roles: {
          leftFoot: passive('Sur le repose-pied'),
          rightFoot: passive('Encore sur les gaz'),
          hand: passive('Deux mains au volant'),
        },
        moves: {
          leadSpeed: [{ from: 0.1, to: 1, value: 14 }],
        },
      },
      {
        title: 'Frein et embrayage à fond',
        description:
          'Les deux pieds écrasent les pédales presque en même temps, le frein en premier. On ne touche pas au levier.',
        speech: 'Frein et embrayage à fond !',
        duration: 0.5,
        roles: {
          leftFoot: active('À fond'),
          rightFoot: active('À fond sur le frein'),
          hand: passive('Deux mains au volant'),
        },
        moves: {
          gas: [{ from: 0, to: 0.15, value: 0 }],
          rightFoot: [{ from: 0.12, to: 0.42, value: 0 }],
          brake: [{ from: 0.44, to: 0.75, value: 1 }],
          leftFoot: [{ from: 0, to: 0.42, value: 1 }],
          clutch: [{ from: 0.5, to: 0.95, value: 1 }],
          speed: [{ from: 0.5, to: 1, value: 44 }],
          leadSpeed: [{ from: 0, to: 0.5, value: 0 }],
        },
      },
      {
        title: 'Garder la pression',
        description:
          "Ne relâche rien. La pédale de frein vibre peut-être : c'est l'ABS, et c'est normal. Il te laisse diriger la voiture, regarde où tu veux aller.",
        speech: "Je garde la pression jusqu'à l'arrêt.",
        duration: 1.6,
        roles: {
          leftFoot: passive('Reste à fond'),
          rightFoot: active('Reste à fond'),
          hand: passive('Deux mains au volant'),
        },
        moves: {
          speed: [{ from: 0, to: 0.95, value: 0 }],
          freeRpm: [{ from: 0, to: 0.7, value: 850 }],
        },
      },
      {
        title: 'Sécuriser',
        description:
          "À l'arrêt, point mort, frein maintenu. Contrôle les rétroviseurs et allume les feux de détresse si la voiture gêne.",
        speech: 'Arrêté. Je passe au point mort.',
        duration: 1.6,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('3e vers point mort'),
        },
        moves: {
          brake: [{ from: 0, to: 0.5, value: 0.5 }],
          hand: [{ from: 0.1, to: 0.45, value: 1 }],
          leverY: [{ from: 0.5, to: 0.8, value: 0 }],
        },
      },
    ],
  },
  {
    name: 'Bouchon',
    road: { slope: 0, leadGap: 5 },
    initial: { clutch: 1, brake: 0.4, leftFoot: 1, leverX: 0, leverY: -1, freeRpm: 850 },
    steps: [
      {
        title: "Laisser l'espace se créer",
        description:
          "En 1re, embrayage au plancher. Attendre deux ou trois mètres de plus évite de s'arrêter à chaque instant.",
        speech: 'Je laisse un espace se créer.',
        duration: 1.6,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: passive('Au volant'),
        },
        moves: {
          leadSpeed: [{ from: 0, to: 1, value: 8 }],
        },
      },
      {
        title: 'Lâcher le frein, trouver le patinage',
        description:
          "Sur le plat, pas besoin d'accélérer : le ralenti du moteur suffit à lancer la voiture.",
        speech: 'Je lâche le frein et je remonte au patinage.',
        duration: 1.5,
        roles: {
          leftFoot: active('Remonte doucement'),
          rightFoot: active('Lâche le frein'),
          hand: passive('Au volant'),
        },
        moves: {
          brake: [{ from: 0, to: 0.3, value: 0 }],
          clutch: [{ from: 0.15, to: 0.9, value: 0.5 }],
          speed: [{ from: 0.8, to: 1, value: 2 }],
        },
      },
      {
        title: 'Avancer au pas, sans accélérer',
        description:
          "Embrayage relâché, la voiture roule seule vers 6 km/h en 1re. L'embrayage ne s'use pas et ta jambe se repose.",
        speech: "J'embraye, la voiture avance au ralenti.",
        duration: 2.4,
        roles: {
          leftFoot: active('Relâche en douceur'),
          rightFoot: passive('Prêt à freiner'),
          hand: passive('Au volant'),
        },
        moves: {
          speed: [{ from: 0, to: 0.45, value: 6.6 }],
          clutch: [{ from: 0.1, to: 0.95, value: 0 }],
          leadSpeed: [{ from: 0, to: 1, value: 6.6 }],
        },
      },
      {
        title: 'Anticiper',
        description:
          'Regarde plusieurs voitures plus loin, pas seulement les feux de celle qui précède.',
        speech: 'Ça ralentit devant, je me prépare.',
        duration: 1.6,
        roles: {
          leftFoot: passive('Prêt, sans appuyer'),
          rightFoot: passive('Prêt à freiner'),
          hand: passive('Au volant'),
        },
        moves: {
          leadSpeed: [{ from: 0, to: 0.7, value: 0 }],
        },
      },
      {
        title: 'Débrayer, puis freiner',
        description:
          "À cette allure, l'embrayage descend en premier : si tu freines sans débrayer, le moteur cale.",
        speech: 'Je débraye et je freine.',
        duration: 1.1,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: active('Freine doucement'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.5, value: 1 }],
          brake: [{ from: 0.35, to: 0.8, value: 0.35 }],
          speed: [{ from: 0.4, to: 1, value: 0 }],
        },
      },
      {
        title: "Point mort si l'arrêt dure",
        description:
          "Au-delà de quelques secondes, passe au point mort pour ne pas garder l'embrayage enfoncé.",
        speech: "L'arrêt dure, je passe au point mort.",
        duration: 1.2,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('1re vers point mort'),
        },
        moves: {
          hand: [{ from: 0, to: 0.35, value: 1 }],
          leverY: [{ from: 0.45, to: 0.7, value: 0 }],
          leverX: [{ from: 0.7, to: 0.95, value: 1 }],
        },
      },
      {
        title: "Relâcher l'embrayage",
        description:
          "Le pied gauche se repose jusqu'au prochain départ. Le pied droit garde le frein.",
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
  {
    name: 'Marche arrière',
    road: { slope: 0 },
    initial: { brake: 0.5, leverX: 1, freeRpm: 850 },
    steps: [
      {
        title: 'Débrayer à fond',
        description:
          "Toujours à l'arrêt complet : la marche arrière craque si la voiture roule encore.",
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
        title: 'Passer la marche arrière',
        description:
          'Ici, le R est en bas à droite. Selon la voiture, il faut soulever une bague ou appuyer sur le levier, et sa place peut changer.',
        speech: 'Je passe la marche arrière.',
        duration: 1.4,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('Point mort vers R'),
        },
        moves: {
          hand: [{ from: 0, to: 0.35, value: 1 }],
          leverX: [{ from: 0.4, to: 0.62, value: 2 }],
          leverY: [{ from: 0.66, to: 0.9, value: 1 }],
        },
      },
      {
        title: 'Regarder tout autour',
        description:
          "Rétroviseurs, angles morts, puis regard vers l'arrière. Les pieds ne bougent pas tant que la voie n'est pas libre.",
        speech: 'Je regarde derrière moi.',
        duration: 1.4,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: passive('Revient au volant'),
        },
        moves: {
          hand: [{ from: 0.1, to: 0.6, value: 0 }],
        },
      },
      {
        title: 'Trouver le patinage',
        description:
          'Le pied droit reste au-dessus du frein, prêt à appuyer. Sur le plat, le ralenti du moteur suffit.',
        speech: 'Je lâche le frein et je remonte au patinage.',
        duration: 1.7,
        roles: {
          leftFoot: active('Remonte doucement'),
          rightFoot: active('Lâche le frein, reste prêt'),
          hand: passive('Au volant'),
        },
        moves: {
          brake: [{ from: 0, to: 0.3, value: 0 }],
          clutch: [{ from: 0.15, to: 0.9, value: 0.5 }],
          speed: [{ from: 0.8, to: 1, value: -1.5 }],
        },
      },
      {
        title: "Doser avec l'embrayage",
        description:
          'Un peu plus haut, la voiture recule plus vite. Un peu plus bas, elle ralentit. Quelques millimètres suffisent.',
        speech: "Je dose la vitesse avec l'embrayage.",
        duration: 3,
        roles: {
          leftFoot: active('Monte et descend à peine'),
          rightFoot: passive('Prêt à freiner'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [
            { from: 0, to: 0.3, value: 0.46 },
            { from: 0.4, to: 0.65, value: 0.57 },
            { from: 0.75, to: 1, value: 0.5 },
          ],
          speed: [
            { from: 0, to: 0.35, value: -4 },
            { from: 0.4, to: 0.7, value: -2 },
            { from: 0.75, to: 1, value: -3 },
          ],
        },
      },
      {
        title: "S'arrêter",
        description: 'Embrayage au plancher, puis frein en douceur.',
        speech: 'Je débraye et je freine.',
        duration: 1.2,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: active('Freine doucement'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.5, value: 1 }],
          brake: [{ from: 0.3, to: 0.75, value: 0.4 }],
          speed: [{ from: 0.3, to: 1, value: 0 }],
        },
      },
      {
        title: 'Revenir au point mort',
        description:
          "Le levier remonte au centre. Pour repartir vers l'avant, tu passerais directement en 1re.",
        speech: 'Je passe au point mort.',
        duration: 1.3,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('R vers point mort'),
        },
        moves: {
          hand: [{ from: 0, to: 0.35, value: 1 }],
          leverY: [{ from: 0.42, to: 0.65, value: 0 }],
          leverX: [{ from: 0.68, to: 0.95, value: 1 }],
        },
      },
      {
        title: "Relâcher l'embrayage",
        description:
          'Le pied gauche se repose, le pied droit garde le frein ou la main serre le frein à main.',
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
  {
    name: 'Après un calage',
    stalls: true,
    road: { slope: 0 },
    initial: {
      clutch: 1,
      gas: 0.08,
      leftFoot: 1,
      rightFoot: 1,
      leverX: 0,
      leverY: -1,
      freeRpm: 1000,
    },
    steps: [
      {
        title: 'Le moteur cale',
        description:
          "L'embrayage est remonté d'un coup : la voiture fait un bond et le moteur s'arrête. Ça arrive à tout le monde.",
        speech: "J'ai relâché trop vite, le moteur cale.",
        duration: 1.2,
        roles: {
          leftFoot: active('Relâche trop vite'),
          rightFoot: passive('Pas assez de gaz'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0, to: 0.35, value: 0 }],
          speed: [
            { from: 0.15, to: 0.35, value: 3 },
            { from: 0.35, to: 0.55, value: 0 },
          ],
          freeRpm: [{ from: 0.35, to: 0.6, value: 0 }],
          gas: [{ from: 0.6, to: 0.85, value: 0 }],
        },
      },
      {
        title: "Freiner d'abord",
        description:
          'Avant tout, immobiliser la voiture. Moteur arrêté, la pédale de frein durcit après quelques appuis : appuie franchement.',
        speech: "Je freine d'abord.",
        duration: 1.1,
        roles: {
          leftFoot: passive('Relâché'),
          rightFoot: active('Des gaz au frein'),
          hand: passive('Au volant'),
        },
        moves: {
          rightFoot: [{ from: 0.1, to: 0.5, value: 0 }],
          brake: [{ from: 0.55, to: 0.9, value: 0.6 }],
        },
      },
      {
        title: 'Débrayer à fond',
        description:
          "Sans cela, la voiture ferait un nouveau bond au démarrage. Beaucoup de voitures récentes l'exigent d'ailleurs pour démarrer.",
        speech: 'Je débraye à fond.',
        duration: 0.9,
        roles: {
          leftFoot: active('Enfonce à fond'),
          rightFoot: passive('Tient le frein'),
          hand: passive('Au volant'),
        },
        moves: {
          clutch: [{ from: 0.05, to: 0.85, value: 1 }],
        },
      },
      {
        title: 'Passer au point mort',
        description:
          'Une sécurité de plus, et une seconde pour respirer. Feux de détresse si tu gênes la circulation.',
        speech: 'Je passe au point mort.',
        duration: 1.1,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('1re vers point mort'),
        },
        moves: {
          hand: [{ from: 0, to: 0.35, value: 1 }],
          leverY: [{ from: 0.45, to: 0.68, value: 0 }],
          leverX: [{ from: 0.7, to: 0.95, value: 1 }],
        },
      },
      {
        title: 'Redémarrer le moteur',
        description:
          'Tourne la clé, ou appuie sur le bouton Start, puis relâche dès que le moteur tourne. Certaines voitures redémarrent seules quand on débraye.',
        speech: 'Je redémarre le moteur.',
        duration: 2,
        roles: {
          leftFoot: passive('Reste au plancher'),
          rightFoot: passive('Tient le frein'),
          hand: active('Clé ou bouton Start'),
        },
        moves: {
          hand: [{ from: 0, to: 0.25, value: 0 }],
          freeRpm: [
            { from: 0.3, to: 0.4, value: 230 },
            { from: 0.65, to: 0.78, value: 1150 },
            { from: 0.85, to: 1, value: 850 },
          ],
        },
      },
      {
        title: 'Passer la 1re',
        description:
          "On reprend le démarrage habituel, sans se presser. Coup d'œil aux rétroviseurs.",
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
        description: 'Un peu plus généreux que la première fois, vers 1 500 tr/min.',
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
          gas: [{ from: 0.65, to: 0.95, value: 0.2 }],
          freeRpm: [{ from: 0.65, to: 1, value: 1500 }],
          hand: [{ from: 0.2, to: 0.7, value: 0 }],
        },
      },
      {
        title: 'Remonter lentement',
        description:
          "C'est ici que tout s'est joué : cette fois, le pied gauche s'arrête au point de patinage.",
        speech: "Je remonte jusqu'au point de patinage.",
        duration: 1.7,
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
          "Compte une à deux secondes, les pieds immobiles, le temps que la voiture prenne de l'élan.",
        speech: 'Je tiens le patinage.',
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
          "La voiture roule, le pied gauche finit de remonter en douceur. C'est reparti.",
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
];
