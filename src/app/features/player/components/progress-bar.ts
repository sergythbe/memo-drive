import { Component, computed, input, output } from '@angular/core';
import { clamp, TimedStep } from '../../../core/simulation/simulation';

const RANGE_MAX = 1000;

@Component({
  selector: 'app-progress-bar',
  template: `
    <div class="segments">
      @for (segment of segments(); track $index) {
        <i [style.flex-grow]="segment.duration"><b [style.width.%]="segment.filled * 100"></b></i>
      }
    </div>
    <div class="thumb" [style.left.%]="progress() * 100"></div>
    <input
      type="range"
      min="0"
      [max]="max"
      step="1"
      aria-label="Position dans la séquence"
      [value]="progress() * max"
      [attr.aria-valuetext]="label()"
      (input)="onInput($event)"
    />
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      height: 44px;
      border-radius: 6px;
    }
    :host(:focus-within) {
      outline: 3px solid var(--left-foot);
      outline-offset: 4px;
    }
    .segments {
      display: flex;
      gap: 3px;
      align-items: center;
    }
    i {
      flex: 1 1 0;
      height: 10px;
      border-radius: 3px;
      background: var(--line);
      overflow: hidden;
    }
    b {
      display: block;
      height: 100%;
      background: var(--progress);
    }
    .thumb {
      position: absolute;
      top: 13px;
      width: 18px;
      height: 18px;
      margin-left: -9px;
      box-sizing: border-box;
      border: 3px solid var(--bg);
      border-radius: 50%;
      background: var(--progress);
      pointer-events: none;
    }
    input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      cursor: ew-resize;
      touch-action: pan-y;
    }
    input::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 2px;
      height: 44px;
    }
    input::-moz-range-thumb {
      width: 2px;
      border: 0;
    }
  `,
})
export class ProgressBar {
  readonly steps = input.required<TimedStep[]>();
  readonly time = input.required<number>();
  readonly progress = input.required<number>();
  readonly label = input('');
  readonly seek = output<number>();

  protected readonly max = RANGE_MAX;
  protected readonly segments = computed(() =>
    this.steps().map((s) => ({
      duration: s.duration,
      filled: clamp((this.time() - s.start) / s.duration),
    })),
  );

  protected onInput(event: Event): void {
    this.seek.emit((event.target as HTMLInputElement).valueAsNumber / RANGE_MAX);
  }
}
