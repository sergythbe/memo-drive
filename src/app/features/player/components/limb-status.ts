import { Component, input } from '@angular/core';
import { Limb, LimbRole } from '../../../core/models/driving.model';

const LIMBS: readonly { key: Limb; name: string; color: string }[] = [
  { key: 'leftFoot', name: 'Pied gauche', color: 'var(--left-foot)' },
  { key: 'rightFoot', name: 'Pied droit', color: 'var(--right-foot)' },
  { key: 'hand', name: 'Main droite', color: 'var(--hand)' },
];

@Component({
  selector: 'app-limb-status',
  template: `
    @for (limb of limbs; track limb.key) {
      <div [class.active]="roles()[limb.key].active" [style.--limb]="limb.color">
        <strong>{{ limb.name }}</strong>
        {{ roles()[limb.key].text }}
      </div>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    div {
      padding: 12px 14px 10px;
      border-radius: 10px;
      background: var(--panel);
      line-height: 1.25;
    }
    strong {
      display: block;
      color: var(--limb);
    }
    .active {
      background: var(--limb);
      color: #0a2350;
    }
    .active strong {
      color: inherit;
    }
    @media (max-width: 600px) {
      :host {
        grid-template-columns: 1fr;
        gap: 6px;
        font-size: 14px;
      }
      div {
        padding: 8px 11px 5px;
      }
    }
  `,
})
export class LimbStatus {
  readonly roles = input.required<Record<Limb, LimbRole>>();
  protected readonly limbs = LIMBS;
}
