import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { SCENARIO_GROUPS, SCENARIOS } from '../../core/data/scenarios';
import { EngineSoundService } from '../../core/services/engine-sound.service';
import { SpeechService } from '../../core/services/speech.service';
import { buildTimeline, clamp, stateAt } from '../../core/simulation/simulation';

const EPSILON = 1e-6;
/** Au-delà de cette fraction de l'étape, une reprise ne répète pas la phrase. */
const REPEAT_LIMIT = 0.15;

export const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

/** État du lecteur. Tout l'affichage se déduit du scénario et de l'instant courant. */
@Injectable()
export class PlayerStore implements OnDestroy {
  private readonly engine = inject(EngineSoundService);
  private readonly speech = inject(SpeechService);
  private readonly timelines = SCENARIOS.map(buildTimeline);

  readonly groups = SCENARIO_GROUPS.map((group) => ({
    name: group.name,
    scenarios: group.scenarios.map((s) => ({ name: s.name, index: SCENARIOS.indexOf(s) })),
  }));
  readonly scenarioIndex = signal(0);
  readonly time = signal(0);
  readonly rate = signal<PlaybackRate>(0.5);
  readonly playing = signal(false);

  readonly timeline = computed(() => this.timelines[this.scenarioIndex()]);
  readonly state = computed(() => stateAt(this.timeline(), this.time()));
  readonly progress = computed(() => this.time() / this.timeline().duration);
  readonly finished = computed(() => this.time() >= this.timeline().duration - EPSILON);
  readonly stepIndex = computed(() => this.finishedStep() ?? this.stepAt(this.time()));
  readonly step = computed(() => this.timeline().steps[this.stepIndex()]);
  readonly isLastStep = computed(() => this.stepIndex() === this.timeline().steps.length - 1);

  /** Étape à garder affichée quand la lecture s'arrête pile sur sa fin */
  private readonly finishedStep = signal<number | null>(null);
  /** Étape jouée seule (lecture pas à pas) */
  private soloStep: number | null = null;
  private spokenStep: number | null = null;
  private lastFrame = 0;
  private frameId = 0;

  ngOnDestroy(): void {
    this.pause();
  }

  selectScenario(index: number): void {
    this.pause();
    this.scenarioIndex.set(index);
    this.moveTo(0);
  }

  togglePlay(): void {
    if (this.playing()) {
      this.pause();
      return;
    }
    this.soloStep = null;
    this.finishedStep.set(null);
    if (this.finished()) this.time.set(0);
    this.play();
  }

  seek(progress: number): void {
    this.pause();
    this.moveTo(progress * this.timeline().duration);
  }

  /** En pause, joue seulement l'étape demandée ; en lecture, poursuit à partir d'elle. */
  goToStep(index: number): void {
    const { steps } = this.timeline();
    const target = clamp(index, 0, steps.length - 1);
    const solo = !this.playing() || this.soloStep !== null;
    this.pause();
    this.moveTo(steps[target].start);
    this.soloStep = solo ? target : null;
    this.play();
  }

  nextStep(): void {
    if (!this.isLastStep()) this.goToStep(this.stepIndex() + 1);
  }

  previousStep(): void {
    this.goToStep(this.stepIndex() - 1);
  }

  pause(): void {
    cancelAnimationFrame(this.frameId);
    this.playing.set(false);
    this.speech.stop();
    this.engine.stop();
  }

  toggleEngine(): void {
    this.engine.toggle();
    if (this.playing()) this.updateSound();
  }

  toggleSpeech(): void {
    this.speech.toggle();
    if (this.playing()) this.speak(this.stepIndex());
  }

  private moveTo(time: number): void {
    this.soloStep = null;
    this.spokenStep = null;
    this.finishedStep.set(null);
    this.time.set(time);
  }

  private play(): void {
    this.playing.set(true);
    this.lastFrame = 0;
    const index = this.stepAt(this.time());
    const { start, duration } = this.timeline().steps[index];
    if (this.time() - start < REPEAT_LIMIT * duration) this.speak(index);
    else this.spokenStep = index;
    this.updateSound();
    this.frameId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    if (this.lastFrame) {
      const elapsed = Math.min(0.1, (now - this.lastFrame) / 1000);
      this.advance(elapsed * this.rate());
    }
    this.lastFrame = now;
    if (!this.playing()) return;

    const index = this.stepAt(this.time());
    if (index !== this.spokenStep) this.speak(index);
    this.updateSound();
    this.frameId = requestAnimationFrame(this.tick);
  };

  private advance(delta: number): void {
    const { steps, duration } = this.timeline();
    const step = steps[this.stepAt(this.time())];
    let next = this.time() + delta;
    // L'étape attend la fin de la phrase avant de laisser la place à la suivante
    if (next >= step.end && this.speech.isSpeaking()) next = step.end - 10 * EPSILON;

    const end = this.soloStep === null ? duration : steps[this.soloStep].end;
    if (next < end) {
      this.time.set(next);
      return;
    }
    this.finishedStep.set(this.soloStep);
    this.soloStep = null;
    this.time.set(end);
    this.pause();
  }

  private stepAt(time: number): number {
    const { steps } = this.timeline();
    const index = steps.findIndex((s) => time < s.end - EPSILON);
    return index === -1 ? steps.length - 1 : index;
  }

  private speak(index: number): void {
    this.spokenStep = index;
    this.speech.say(this.timeline().steps[index].speech);
  }

  private updateSound(): void {
    this.engine.update(this.state(), this.speech.isSpeaking());
  }
}
