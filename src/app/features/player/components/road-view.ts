import { Component, computed, input } from '@angular/core';
import { DrivingState, Road } from '../../../core/models/driving.model';
import { clamp } from '../../../core/simulation/simulation';

const PIXELS_PER_METER = 10;
const CAR_LENGTH = 57;
const GROUND_Y = 74;
const POST_SPACING = 90;
/** Pente accentuée à l'écran pour rester lisible */
const SLOPE_EXAGGERATION = 1.6;

/** Vue de côté : la voiture reste en place, la route défile. */
@Component({
  selector: 'app-road-view',
  template: `
    <svg class="panel" viewBox="0 0 440 96" role="img" [attr.aria-label]="label()">
      <g [attr.transform]="tilt()">
        <g [attr.transform]="scroll()">
          @for (x of posts; track x) {
            <path
              [attr.d]="'M' + x + ' 74V54'"
              stroke="#33538c"
              stroke-width="5"
              stroke-linecap="round"
            />
          }
        </g>
        <rect x="-2000" y="74" width="5000" height="900" fill="#021130" />
        <path
          d="M-1980 82H3000"
          stroke="#5f82bd"
          stroke-width="3"
          stroke-dasharray="30 30"
          [attr.stroke-dashoffset]="state().distance * scale"
        />
        @if (leadX(); as x) {
          <g [attr.transform]="'translate(' + x + ' 74) scale(1.3)'">
            <path [attr.d]="body" fill="#a9bfe6" />
            <path [attr.d]="windows" fill="#0a2350" />
            <circle cx="-13" cy="-4" r="4.5" fill="#03183d" stroke="#a9bfe6" />
            <circle cx="13" cy="-4" r="4.5" fill="#03183d" stroke="#a9bfe6" />
            <rect
              x="-23"
              y="-11"
              width="4"
              height="4"
              rx="1"
              [attr.fill]="state().leadBraking ? '#ff3b30' : '#7a3a3a'"
            />
          </g>
        }
        <g [attr.transform]="car()">
          <path [attr.d]="body" fill="#fff" />
          <path [attr.d]="windows" fill="#0a2350" />
          <rect
            x="-23"
            y="-11"
            width="4"
            height="4"
            rx="1"
            [attr.fill]="state().brake > 0.02 ? '#ff3b30' : '#7a3a3a'"
          />
          @if (state().gear === 'R') {
            <rect x="-23" y="-7" width="4" height="3" fill="#ffd54a" />
          }
        </g>
        <g [attr.transform]="wheels()">
          <circle cx="-13" cy="-4" r="4.5" fill="#03183d" stroke="#fff" />
          <circle cx="13" cy="-4" r="4.5" fill="#03183d" stroke="#fff" />
        </g>
      </g>
      @if (road().slope) {
        <text x="10" y="24" font-size="17" fill="#d5e3ff">Pente {{ road().slope }} %</text>
      }
    </svg>
  `,
  styles: `
    svg {
      height: 96px;
    }
  `,
})
export class RoadView {
  readonly state = input.required<DrivingState>();
  readonly road = input.required<Road>();

  protected readonly scale = PIXELS_PER_METER;
  protected readonly body =
    'M-22 -5V-10C-20 -13 -15 -13 -11 -14L-5 -20H7L14 -13C19 -12 22 -11 22 -7V-5Z';
  protected readonly windows = 'M-8 -13.5L-3.5 -18H1V-13.5ZM3 -13.5V-18H6.3L10.5 -13.5Z';
  protected readonly posts = Array.from({ length: 34 }, (_, i) => (i - 11) * POST_SPACING);

  protected readonly label = computed(() =>
    this.road().slope ? `Voiture dans une pente de ${this.road().slope} %` : 'Voiture sur la route',
  );
  private readonly carX = computed(() => (this.road().leadGap === undefined ? 220 : 80));

  protected readonly tilt = computed(() => {
    const angle = (Math.atan(this.road().slope / 100) * 180) / Math.PI;
    return `rotate(${-angle * SLOPE_EXAGGERATION} ${this.carX()} ${GROUND_Y})`;
  });
  protected readonly scroll = computed(
    () => `translate(${-((this.state().distance * PIXELS_PER_METER) % POST_SPACING)} 0)`,
  );
  protected readonly wheels = computed(() => `translate(${this.carX()} ${GROUND_Y}) scale(1.3)`);

  /** L'avant se soulève au point de patinage et plonge au freinage. */
  protected readonly car = computed(() => {
    const { clutch, brake, speed, gear, rpm } = this.state();
    const pulling =
      gear !== 'N' && rpm > 300 ? clamp((0.62 - clutch) / 0.12) * clamp((clutch - 0.1) / 0.3) : 0;
    const direction = gear === 'R' ? -1 : 1;
    const diving = brake * clamp(speed / 10);
    return `${this.wheels()} rotate(${-3 * pulling * direction + 3 * diving})`;
  });

  protected readonly leadX = computed(() => {
    const { leadGap } = this.state();
    return leadGap === undefined
      ? undefined
      : this.carX() + CAR_LENGTH + leadGap * PIXELS_PER_METER;
  });
}
