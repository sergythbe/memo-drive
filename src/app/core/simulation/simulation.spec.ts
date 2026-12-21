import { SCENARIOS } from '../data/scenarios';
import { DrivingState } from '../models/driving.model';
import { buildTimeline, stateAt } from './simulation';

const FRAME = 0.01;

describe.each(SCENARIOS)('simulation : $name', (scenario) => {
  const timeline = buildTimeline(scenario);
  const frames: DrivingState[] = [];
  for (let t = 0; t <= timeline.duration; t += FRAME) frames.push(stateAt(timeline, t));

  it('ne bouge le levier que main dessus et embrayage au plancher', () => {
    const moving = frames.filter((f, i) => {
      const previous = frames[i - 1];
      return previous && (f.leverX !== previous.leverX || f.leverY !== previous.leverY);
    });
    expect(moving.length).toBeGreaterThan(0);
    expect(moving.every((f) => f.clutch > 0.98 && f.hand > 0.98)).toBe(true);
  });

  it("n'appuie sur une pédale que si le pied est au-dessus", () => {
    expect(frames.every((f) => f.clutch < 0.02 || f.leftFoot > 0.98)).toBe(true);
    expect(frames.every((f) => f.brake < 0.02 || f.rightFoot < 0.02)).toBe(true);
    expect(frames.every((f) => f.gas < 0.02 || f.rightFoot > 0.98)).toBe(true);
  });

  it('garde un régime continu et ne cale jamais', () => {
    const jumps = frames.slice(1).map((f, i) => Math.abs(f.rpm - frames[i].rpm));
    expect(Math.max(...jumps)).toBeLessThan(60);
    expect(Math.min(...frames.map((f) => f.rpm))).toBeGreaterThan(750);
  });
});

describe('enchaînement des rapports', () => {
  const lastGear = (index: number) => {
    const timeline = buildTimeline(SCENARIOS[index]);
    return stateAt(timeline, timeline.duration).gear;
  };

  it('termine chaque scénario sur le bon rapport', () => {
    expect([0, 1, 2, 3].map(lastGear)).toEqual(['1', '3', 'N', '4']);
  });

  it("ralentit en 2e sur environ 150 m, sans jamais s'arrêter", () => {
    const timeline = buildTimeline(SCENARIOS[3]);
    let distance = 0;
    let slowest = Infinity;
    const reprise = timeline.steps.findIndex((s) => s.title === 'La voie se libère');
    for (let t = 0; t < timeline.duration; t += FRAME) {
      const { speed } = stateAt(timeline, t);
      slowest = Math.min(slowest, speed);
      if (t < timeline.steps[reprise].start) distance += (speed / 3.6) * FRAME;
    }
    expect(slowest).toBeGreaterThan(15);
    expect(stateAt(timeline, timeline.steps[reprise].start).gear).toBe('2');
    expect(distance).toBeGreaterThan(110);
    expect(distance).toBeLessThan(150);
  });
});
