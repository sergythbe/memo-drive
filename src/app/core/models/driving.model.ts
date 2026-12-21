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
  /** km/h */
  speed: number;
  /** Régime (tr/min) quand le moteur est séparé des roues */
  freeRpm: number;
}

export type Channel = keyof Channels;
export type Gear = '1' | '2' | '3' | '4' | '5' | 'R' | 'N';
export type ClutchLink = 'séparés' | 'patinage' | 'solidaires' | 'point mort';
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

export interface Scenario {
  name: string;
  initial: Channels;
  steps: Step[];
}

/** Photo complète de la voiture et du conducteur à un instant donné. */
export interface DrivingState extends Channels {
  gear: Gear;
  rpm: number;
  link: ClutchLink;
}
