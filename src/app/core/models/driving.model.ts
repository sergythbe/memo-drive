/** Grandeurs animées. Les pédales, pieds et main vont de 0 à 1. */
export interface Channels {
  /** 0 = relâché, 1 = au plancher */
  clutch: number;
  brake: number;
  gas: number;
  /** 0 = repose-pied, 1 = au-dessus de l'embrayage */
  leftFoot: number;
  /** 0 = au-dessus du frein, 1 = au-dessus de l'accélérateur */
  rightFoot: number;
  /** 0 = au volant, 1 = sur le levier */
  hand: number;
  /** Colonne de la grille : 0 (1re-2e), 1 (3e-4e), 2 (5e-R) */
  leverX: number;
  /** Rangée de la grille : -1 (haut), 0 (point mort), 1 (bas) */
  leverY: number;
  /** Frein à main : 0 = desserré, 1 = serré */
  handbrake: number;
  /** 1 = main sur le frein à main (prioritaire sur `hand`) */
  handbrakeHand: number;
  /** km/h, négatif en marche arrière */
  speed: number;
  /** Vitesse du véhicule qui précède, en km/h */
  leadSpeed: number;
  /** Régime (tr/min) quand le moteur est séparé des roues */
  freeRpm: number;
}

export type Channel = keyof Channels;
export type Gear = '1' | '2' | '3' | '4' | '5' | 'R' | 'N';
export type ClutchLink = 'séparés' | 'patinage' | 'solidaires' | 'point mort' | 'moteur arrêté';
export type Limb = 'leftFoot' | 'rightFoot' | 'hand';

/** Amène une grandeur à `value`, entre deux fractions (0 à 1) de la durée de l'étape. */
export interface Move {
  from: number;
  to: number;
  value: number;
}

export interface LimbRole {
  text: string;
  active: boolean;
}

export interface Step {
  title: string;
  description: string;
  /** Phrase prononcée par la voix de synthèse */
  speech: string;
  /** Durée en secondes à la vitesse 1x */
  duration: number;
  roles: Record<Limb, LimbRole>;
  moves: Partial<Record<Channel, Move[]>>;
}

/** Vue de côté de la route, pour les scénarios où elle aide à comprendre. */
export interface Road {
  /** Pente en % */
  slope: number;
  /** Distance de départ avec le véhicule qui précède, en mètres */
  leadGap?: number;
}

export interface Scenario {
  name: string;
  road?: Road;
  /** Le moteur cale pendant ce scénario */
  stalls?: boolean;
  /** Les grandeurs absentes valent 0 */
  initial: Partial<Channels>;
  steps: Step[];
}

/** Photo complète de la voiture et du conducteur à un instant donné. */
export interface DrivingState extends Channels {
  gear: Gear;
  rpm: number;
  link: ClutchLink;
  /** Distance parcourue depuis le début, en mètres */
  distance: number;
  /** Feux de freinage du véhicule qui précède */
  leadBraking: boolean;
  /** Distance avec le véhicule qui précède, en mètres */
  leadGap?: number;
}
