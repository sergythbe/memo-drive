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

  it('garde la main au volant quand le texte le dit', () => {
    for (const step of timeline.steps.filter((s) => s.roles.hand.text === 'Au volant')) {
      const during = frames.filter((_, i) => i * FRAME > step.start && i * FRAME < step.end);
      expect(
        during.every((f) => f.hand < 0.02 && f.handbrakeHand < 0.02),
        step.title,
      ).toBe(true);
    }
  });

  it('ne touche au frein à main que main dessus', () => {
    const moving = frames.filter((f, i) => i && f.handbrake !== frames[i - 1].handbrake);
    expect(moving.every((f) => f.handbrakeHand > 0.98)).toBe(true);
  });

  it('ne recule pas dans une pente et ne touche pas le véhicule qui précède', () => {
    if (scenario.road?.slope) expect(frames.every((f) => f.speed >= 0)).toBe(true);
    expect(frames.every((f) => (f.leadGap ?? Infinity) > 2)).toBe(true);
  });

  it('ne retient la voiture dans une pente que par un frein ou le patinage', () => {
    if (!scenario.road?.slope) return;
    const stopped = frames.filter((f) => f.speed === 0);
    expect(stopped.every((f) => f.handbrake > 0.9 || f.brake > 0.2 || f.link === 'patinage')).toBe(
      true,
    );
  });

  it.skipIf(scenario.stalls)('garde un régime continu et ne cale jamais', () => {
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
    expect(SCENARIOS.map((_, i) => lastGear(i))).toEqual([
      '1',
      '3',
      'N',
      '4',
      '1',
      '1',
      'N',
      'N',
      'N',
      '1',
    ]);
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
