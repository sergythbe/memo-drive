import { Component, computed, input } from '@angular/core';
import { DrivingState, Gear } from '../../../core/models/driving.model';
import { mix } from '../../../core/simulation/simulation';

const COLUMNS = [120, 185, 250];
const NEUTRAL_Y = 156;
const THROW = 64;
const WHEEL = { x: 34, y: 120 };
const HANDBRAKE = { x: 22, y: 292, length: 72, releasedAngle: 8, travel: 42 };

const LABELS: readonly { gear: Gear; x: number; y: number }[] = [
  { gear: '1', x: 120, y: 44 },
  { gear: '3', x: 185, y: 44 },
  { gear: '5', x: 250, y: 44 },
  { gear: '2', x: 120, y: 288 },
  { gear: '4', x: 185, y: 288 },
  { gear: 'R', x: 250, y: 288 },
  { gear: 'N', x: 285, y: 166 },
];

@Component({
  selector: 'app-gear-shift',
  templateUrl: './gear-shift.html',
})
export class GearShift {
  readonly state = input.required<DrivingState>();
  protected readonly labels = LABELS;

  private readonly knobPosition = computed(() => {
    const { leverX, leverY } = this.state();
    const column = Math.min(Math.floor(leverX), COLUMNS.length - 2);
    return {
      x: mix(COLUMNS[column], COLUMNS[column + 1], leverX - column),
      y: NEUTRAL_Y + leverY * THROW,
    };
  });

  /** Extrémité du frein à main : il se lève quand on le serre. */
  protected readonly handbrakeTip = computed(() => {
    const { x, y, length, releasedAngle, travel } = HANDBRAKE;
    const angle = ((releasedAngle + travel * this.state().handbrake) * Math.PI) / 180;
    return { x: x + length * Math.cos(angle), y: y - length * Math.sin(angle) };
  });

  protected readonly knob = computed(() => {
    const { x, y } = this.knobPosition();
    return `translate(${x} ${y})`;
  });

  protected readonly hand = computed(() => {
    const { x, y } = this.knobPosition();
    const { hand, handbrakeHand } = this.state();
    const tip = this.handbrakeTip();
    const handX = mix(mix(WHEEL.x, x, hand), tip.x, handbrakeHand);
    const handY = mix(mix(WHEEL.y, y, hand), tip.y, handbrakeHand);
    return `translate(${handX} ${handY})`;
  });
}
