import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { DrivingState } from '../../../core/models/driving.model';
import { mix } from '../../../core/simulation/simulation';

const PEDALS = [
  { channel: 'clutch', x: 130, width: 76, height: 70, color: 'var(--left-foot)' },
  { channel: 'brake', x: 240, width: 78, height: 64, color: 'var(--right-foot)' },
  { channel: 'gas', x: 350, width: 54, height: 96, color: 'var(--right-foot)' },
] as const;

const PEDAL_Y = 112;
const TRAVEL = 34;
const FOOTREST_X = 45;
const [CLUTCH_X, BRAKE_X, GAS_X] = PEDALS.map((p) => p.x);

@Component({
  selector: 'app-pedals',
  imports: [NgTemplateOutlet],
  templateUrl: './pedals.html',
})
export class Pedals {
  readonly state = input.required<DrivingState>();

  /** Une pédale enfoncée s'éloigne du conducteur : elle remonte à l'écran et rapetisse. */
  protected readonly pedals = computed(() =>
    PEDALS.map((pedal) => {
      const pressed = this.state()[pedal.channel];
      const y = PEDAL_Y - pressed * TRAVEL;
      const scale = 1 - pressed * 0.16;
      const released = 1 - pressed;
      return {
        ...pedal,
        pressed,
        gaugeX: pedal.x + pedal.width / 2 + 9,
        grips: [-0.3, -0.1, 0.1, 0.3].map((f) => f * pedal.height),
        arm: `M${pedal.x} 0V${y - 20}`,
        transform: `translate(${pedal.x} ${y}) scale(${scale})`,
        shadow: `translate(${pedal.x + 14 * released} ${y + 4 + 20 * released}) scale(${scale})`,
      };
    }),
  );

  protected readonly leftFoot = computed(() => {
    const { leftFoot, clutch } = this.state();
    return footTransform(mix(FOOTREST_X, CLUTCH_X, leftFoot), clutch, leftFoot);
  });

  protected readonly rightFoot = computed(() => {
    const { rightFoot, brake, gas } = this.state();
    return footTransform(mix(BRAKE_X, GAS_X, rightFoot), Math.max(brake, gas), rightFoot);
  });
}

/** Le pied se soulève à mi-chemin quand il passe d'une position à l'autre. */
function footTransform(x: number, pressed: number, transfer: number): string {
  const lift = Math.sin(Math.PI * transfer);
  const y = PEDAL_Y + TRAVEL - pressed * TRAVEL + lift * 12;
  return `translate(${x} ${y}) scale(${1 - pressed * 0.1 + lift * 0.06})`;
}
