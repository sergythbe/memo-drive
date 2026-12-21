import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { EngineSoundService } from '../../core/services/engine-sound.service';
import { SpeechService } from '../../core/services/speech.service';
import { GearShift } from './components/gear-shift';
import { LimbStatus } from './components/limb-status';
import { Pedals } from './components/pedals';
import { ProgressBar } from './components/progress-bar';
import { RoadView } from './components/road-view';
import { PLAYBACK_RATES, PlayerStore } from './player.store';

@Component({
  selector: 'app-player',
  imports: [DecimalPipe, GearShift, LimbStatus, Pedals, ProgressBar, RoadView],
  providers: [PlayerStore],
  templateUrl: './player.html',
  styleUrl: './player.css',
  host: {
    '(document:keydown)': 'onKeydown($event)',
    '(document:visibilitychange)': 'onVisibilityChange()',
  },
})
export class Player {
  protected readonly store = inject(PlayerStore);
  protected readonly engine = inject(EngineSoundService);
  protected readonly speech = inject(SpeechService);
  protected readonly rates = PLAYBACK_RATES;

  protected readonly playLabel = computed(() => {
    if (this.store.playing()) return 'Pause';
    return this.store.finished() ? 'Rejouer' : 'Lecture';
  });
  protected readonly displayedSpeed = computed(() =>
    Math.round(Math.abs(this.store.state().speed)),
  );
  protected readonly displayedRpm = computed(() => Math.round(this.store.state().rpm / 50) * 50);

  protected onKeydown(event: KeyboardEvent): void {
    const tag = (event.target as HTMLElement).tagName;
    if (event.key === ' ' && tag !== 'BUTTON') {
      event.preventDefault();
      this.store.togglePlay();
    } else if (tag !== 'INPUT' && event.key === 'ArrowRight') {
      this.store.nextStep();
    } else if (tag !== 'INPUT' && event.key === 'ArrowLeft') {
      this.store.previousStep();
    }
  }

  protected onVisibilityChange(): void {
    if (document.hidden && this.store.playing()) this.store.pause();
  }
}
