import {
  Channel,
  Channels,
  ClutchLink,
  DrivingState,
  Gear,
  Road,
  Scenario,
  Step,
} from '../models/driving.model';

/** tr/min par km/h quand l'embrayage est relâché */
const RPM_PER_KMH: Partial<Record<Gear, number>> = {
  '1': 130,
  '2': 72,
  '3': 48,
  '4': 36,
  '5': 29,
  R: 130,
};
const TOP_GEARS: readonly Gear[] = ['1', '3', '5'];
const BOTTOM_GEARS: readonly Gear[] = ['2', '4', 'R'];

const AT_REST: Channels = {
  clutch: 0,
  brake: 0,
  gas: 0,
  leftFoot: 0,
  rightFoot: 0,
  hand: 0,
  leverX: 1,
  leverY: 0,
  handbrake: 0,
  handbrakeHand: 0,
  speed: 0,
  leadSpeed: 0,
  freeRpm: 850,
};
/** Vitesses : variation linéaire, donc accélération constante */
const LINEAR: ReadonlySet<Channel> = new Set(['speed', 'leadSpeed']);

interface Segment {
  start: number;
  end: number;
  from: number;
  to: number;
}

export interface TimedStep extends Step {
  start: number;
  end: number;
}

export interface Timeline {
  name: string;
  road?: Road;
  usesHandbrake: boolean;
  initial: Channels;
  steps: TimedStep[];
  duration: number;
  tracks: Record<Channel, Segment[]>;
}

export const clamp = (x: number, min = 0, max = 1): number => Math.min(max, Math.max(min, x));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Convertit les gestes relatifs à chaque étape en segments datés sur toute la séquence. */
export function buildTimeline(scenario: Scenario): Timeline {
  const initial = { ...AT_REST, ...scenario.initial };
  const channels = Object.keys(initial) as Channel[];
  const current = { ...initial };
  const tracks = Object.fromEntries(channels.map((c) => [c, []])) as unknown as Record<
    Channel,
    Segment[]
  >;
  let clock = 0;

  const steps = scenario.steps.map((step): TimedStep => {
    const start = clock;
    for (const channel of channels) {
      for (const move of step.moves[channel] ?? []) {
        tracks[channel].push({
          start: start + move.from * step.duration,
          end: start + move.to * step.duration,
          from: current[channel],
          to: move.value,
        });
        current[channel] = move.value;
      }
    }
    clock += step.duration;
    return { ...step, start, end: clock };
  });

  return {
    name: scenario.name,
    road: scenario.road,
    usesHandbrake: tracks.handbrake.length > 0,
    initial,
    steps,
    duration: clock,
    tracks,
  };
}

/**
 * Fonction pure du temps : le même instant donne toujours le même état.
 * C'est ce qui permet d'avancer, de reculer ou de ralentir librement.
 */
export function stateAt(timeline: Timeline, time: number): DrivingState {
  const values = { ...timeline.initial };
  for (const channel of Object.keys(values) as Channel[]) {
    const segment = timeline.tracks[channel].filter((s) => s.start <= time).at(-1);
    if (!segment) continue;
    const ratio = clamp((time - segment.start) / (segment.end - segment.start));
    values[channel] = mix(segment.from, segment.to, LINEAR.has(channel) ? ratio : smooth(ratio));
  }
  const gear = gearOf(values);
  const rpm = rpmOf(values, gear);
  const distance = travelled(timeline, 'speed', time);
  const startGap = timeline.road?.leadGap;
  const leadGap =
    startGap === undefined
      ? undefined
      : startGap + travelled(timeline, 'leadSpeed', time) - distance;
  const leadBraking =
    values.leadSpeed === 0 ||
    timeline.tracks.leadSpeed.some((s) => s.start <= time && time < s.end && s.to < s.from);
  return { ...values, gear, rpm, link: linkOf(values, gear, rpm), distance, leadGap, leadBraking };
}

/** Intégrale exacte d'une vitesse en km/h : chaque segment est linéaire. Résultat en mètres. */
function travelled(timeline: Timeline, channel: 'speed' | 'leadSpeed', time: number): number {
  let clock = 0;
  let speed = timeline.initial[channel];
  let area = 0;
  for (const segment of timeline.tracks[channel]) {
    if (segment.start >= time) break;
    area += speed * (segment.start - clock);
    const end = Math.min(time, segment.end);
    const ratio = (end - segment.start) / (segment.end - segment.start);
    speed = mix(segment.from, segment.to, ratio);
    area += ((segment.from + speed) / 2) * (end - segment.start);
    clock = end;
  }
  return (area + speed * (time - clock)) / 3.6;
}

function gearOf({ leverX, leverY }: Channels): Gear {
  const column = Math.round(leverX);
  if (leverY < -0.6) return TOP_GEARS[column];
  if (leverY > 0.6) return BOTTOM_GEARS[column];
  return 'N';
}

/** Embrayage relâché, les roues imposent le régime ; enfoncé, le moteur tourne librement. */
function rpmOf({ clutch, speed, freeRpm }: Channels, gear: Gear): number {
  const ratio = RPM_PER_KMH[gear];
  return ratio ? mix(freeRpm, Math.abs(speed) * ratio, clamp((0.48 - clutch) / 0.2)) : freeRpm;
}

function linkOf({ clutch }: Channels, gear: Gear, rpm: number): ClutchLink {
  if (rpm < 300) return 'moteur arrêté';
  if (clutch > 0.6) return 'séparés';
  if (gear === 'N') return 'point mort';
  return clutch > 0.28 ? 'patinage' : 'solidaires';
}
