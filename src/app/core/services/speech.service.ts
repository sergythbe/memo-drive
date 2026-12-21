import { Injectable, signal } from '@angular/core';

const START_TIMEOUT_MS = 4000;
const MAX_SENTENCE_MS = 8000;

/** Voix de synthèse française du navigateur. */
@Injectable({ providedIn: 'root' })
export class SpeechService {
  readonly enabled = signal(true);
  readonly notice = signal('');

  private readonly synth = globalThis.speechSynthesis as SpeechSynthesis | undefined;
  private current?: SpeechSynthesisUtterance;
  private deadline = 0;
  private unavailable = false;

  constructor() {
    this.synth?.getVoices(); // déclenche le chargement des voix
  }

  /** Vrai tant qu'une phrase est en cours, avec une durée maximale par sécurité. */
  isSpeaking(): boolean {
    return !!this.current && performance.now() < this.deadline;
  }

  say(text: string): void {
    if (!this.enabled() || this.unavailable) return;
    this.stop();
    if (!this.synth) {
      this.fail("La voix n'est pas disponible dans ce navigateur. Essayez Chrome, Edge ou Safari.");
      return;
    }
    const voices = this.synth.getVoices();
    const french = voices.filter((v) => /^fr/i.test(v.lang));
    if (voices.length && !french.length) {
      this.fail(
        "Aucune voix française n'est installée sur cet appareil. Ajoutez-en une dans ses réglages de synthèse vocale.",
      );
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voice =
      french.find((v) => /natural|google|premium|enhanced/i.test(v.name)) ??
      french.find((v) => /fr.FR/i.test(v.lang)) ??
      french[0];
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'fr-FR';
    utterance.rate = 1.1;

    let started = false;
    const onFailure = () => {
      if (this.current === utterance) {
        this.fail(
          "La voix n'a pas pu démarrer. Désactivez puis réactivez « Voix » pour réessayer.",
        );
      }
    };
    utterance.onstart = () => (started = true);
    utterance.onend = () => {
      if (this.current === utterance) this.current = undefined;
    };
    utterance.onerror = onFailure;
    setTimeout(() => !started && onFailure(), START_TIMEOUT_MS);

    this.current = utterance;
    this.deadline = performance.now() + MAX_SENTENCE_MS;
    this.synth.speak(utterance);
  }

  stop(): void {
    this.current = undefined;
    if (this.synth?.speaking || this.synth?.pending) this.synth.cancel();
  }

  toggle(): void {
    this.enabled.update((on) => !on);
    this.unavailable = false;
    this.notice.set('');
    if (!this.enabled()) this.stop();
  }

  private fail(message: string): void {
    this.current = undefined;
    this.unavailable = true;
    this.notice.set(message);
  }
}
