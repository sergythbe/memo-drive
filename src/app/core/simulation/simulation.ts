import {
  Channel,
  Channels,
  ClutchLink,
  DrivingState,
  Gear,
  Scenario,
  Step,
} from '../models/driving.model';

/** tr/min par km/h quand l'embrayage est relâché */
const RPM_PER_KMH: Partial<Record<Gear, number>> = { '1': 130, '2': 72, '3': 48, '4': 36, '5': 29 };
const TOP_GEARS: readonly Gear[] = ['1', '3', '5'];
const BOTTOM_GEARS: readonly Gear[] = ['2', '4', 'R'];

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
  const channels = Object.keys(scenario.initial) as Channel[];
  const current = { ...scenario.initial };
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

  return { name: scenario.name, initial: scenario.initial, steps, duration: clock, tracks };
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
    values[channel] = mix(segment.from, segment.to, channel === 'speed' ? ratio : smooth(ratio));
  }
  const gear = gearOf(values);
  return { ...values, gear, rpm: rpmOf(values, gear), link: linkOf(values, gear) };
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
  return ratio ? mix(freeRpm, speed * ratio, clamp((0.48 - clutch) / 0.2)) : freeRpm;
}

function linkOf({ clutch }: Channels, gear: Gear): ClutchLink {
  if (clutch > 0.6) return 'séparés';
  if (gear === 'N') return 'point mort';
  return clutch > 0.28 ? 'patinage' : 'solidaires';
}
