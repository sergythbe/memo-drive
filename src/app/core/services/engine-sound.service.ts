import { Injectable, signal } from '@angular/core';
import { DrivingState, Gear } from '../models/driving.model';

const HARMONICS = 64;
const IDLE_VOLUME = 0.9;
/** Volume réduit pendant que la voix parle */
const DUCKED_VOLUME = 0.4;

/** Moteur 4 cylindres synthétisé : le régime donne la hauteur, les gaz donnent le timbre et le volume. */
@Injectable({ providedIn: 'root' })
export class EngineSoundService {
  readonly enabled = signal(true);
  private engine?: EngineSynth;

  /** À appeler une première fois depuis un clic : les navigateurs bloquent le son sinon. */
  update(state: DrivingState, ducked: boolean): void {
    if (!this.enabled()) return;
    this.engine ??= this.createEngine();
    this.engine?.update(state, ducked ? DUCKED_VOLUME : IDLE_VOLUME);
  }

  stop(): void {
    this.engine?.stop();
  }

  toggle(): void {
    this.enabled.update((on) => !on);
    if (!this.enabled()) this.stop();
  }

  private createEngine(): EngineSynth | undefined {
    return typeof AudioContext === 'undefined' ? undefined : new EngineSynth(new AudioContext());
  }
}

class EngineSynth {
  private readonly output: AudioNode;
  private readonly master: GainNode;
  private readonly tone: BiquadFilterNode;
  private readonly cylinders: OscillatorNode;
  private readonly cylindersGain: GainNode;
  private readonly intakeGain: GainNode;
  private readonly intakePulse: GainNode;
  private readonly roadGain: GainNode;
  private readonly noise: AudioBuffer;
  private lastGear?: Gear;

  constructor(private readonly context: AudioContext) {
    this.output = context.createDynamicsCompressor();
    this.output.connect(context.destination);
    this.master = this.gain(0, this.output);

    // Moteur : un oscillateur riche en harmoniques, coloré par deux résonances
    this.tone = this.filter('lowpass', 500, 0.7, this.master);
    const body = this.filter('peaking', 150, 1.1, this.tone, 7);
    const exhaust = this.filter('peaking', 420, 1.4, body, 5);
    this.cylindersGain = this.gain(0.2, exhaust);
    this.cylinders = context.createOscillator();
    this.cylinders.setPeriodicWave(this.engineWave());
    this.cylinders.connect(this.cylindersGain);

    this.noise = this.createNoise();
    const noise = context.createBufferSource();
    noise.buffer = this.noise;
    noise.loop = true;

    // Admission d'air, rythmée par les cylindres
    this.intakeGain = this.gain(0, this.filter('bandpass', 480, 0.6, this.master));
    this.intakePulse = this.gain(0, this.intakeGain.gain);
    this.cylinders.connect(this.intakePulse);
    noise.connect(this.intakeGain);

    // Bruit de roulement
    this.roadGain = this.gain(0, this.filter('lowpass', 340, 0.5, this.master));
    noise.connect(this.roadGain);

    // Légère irrégularité, pour un rendu moins mécanique
    const wobble = this.gain(540, this.cylinders.detune);
    noise.connect(this.filter('lowpass', 7, 0.5, wobble));

    this.cylinders.start();
    noise.start();
  }

  update({ rpm, gas, speed, gear }: DrivingState, volume: number): void {
    if (this.context.state !== 'running') void this.context.resume().catch(() => undefined);
    this.glide(this.cylinders.frequency, rpm / 120); // un cycle = deux tours
    this.glide(this.tone.frequency, 320 + rpm * 0.22 + gas * 1900);
    this.glide(this.cylindersGain.gain, 0.13 + gas * 0.24 + rpm / 40000);
    this.glide(this.intakeGain.gain, 0.03 + gas * 0.12);
    this.glide(this.intakePulse.gain, 0.03 + gas * 0.12);
    this.glide(this.roadGain.gain, (Math.abs(speed) / 50) * 0.16);
    // Silence moteur coupé, volume réduit pendant que le démarreur tourne
    this.glide(this.master.gain, volume * Math.min(1, rpm / 500), 0.07);
    if (this.lastGear && gear !== this.lastGear) this.clunk(gear === 'N');
    this.lastGear = gear;
  }

  stop(): void {
    this.lastGear = undefined;
    this.glide(this.master.gain, 0, 0.05);
  }

  /** Bruit du levier : léger en sortant d'un rapport, plus franc en l'engageant. */
  private clunk(leaving: boolean): void {
    const now = this.context.currentTime;
    const envelope = this.gain(0, this.output);
    envelope.gain.setValueAtTime(leaving ? 0.35 : 1.1, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    source.connect(this.filter('bandpass', leaving ? 900 : 420, 2, envelope));
    source.start(now, Math.random());
    source.stop(now + 0.1);
  }

  /** Quatre allumages par cycle : les harmoniques multiples de 4 dominent. */
  private engineWave(): PeriodicWave {
    const real = new Float32Array(HARMONICS + 1);
    const imaginary = new Float32Array(HARMONICS + 1);
    for (let h = 1; h <= HARMONICS; h++) {
      const weight = h % 4 === 0 ? 1 : h % 2 === 0 ? 0.3 : 0.13;
      const amplitude = weight / Math.pow(h / 4 + 0.4, 0.75);
      const phase = h * h * 1.7;
      real[h] = amplitude * Math.cos(phase);
      imaginary[h] = amplitude * Math.sin(phase);
    }
    return this.context.createPeriodicWave(real, imaginary);
  }

  private createNoise(): AudioBuffer {
    const rate = this.context.sampleRate;
    const buffer = this.context.createBuffer(1, rate * 2, rate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private gain(value: number, target: AudioNode | AudioParam): GainNode {
    const node = this.context.createGain();
    node.gain.value = value;
    if (target instanceof AudioParam) node.connect(target);
    else node.connect(target);
    return node;
  }

  private filter(
    type: BiquadFilterType,
    frequency: number,
    q: number,
    target: AudioNode,
    boost = 0,
  ): BiquadFilterNode {
    const node = this.context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.gain.value = boost;
    node.connect(target);
    return node;
  }

  private glide(param: AudioParam, value: number, smoothing = 0.04): void {
    param.setTargetAtTime(value, this.context.currentTime, smoothing);
  }
}
