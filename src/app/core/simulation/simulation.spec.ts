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

  it('termine en 1re, en 3e, puis au point mort', () => {
    expect([0, 1, 2].map(lastGear)).toEqual(['1', '3', 'N']);
  });
});
