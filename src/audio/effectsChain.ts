export interface GuitarToneSettings {
  mode: 'clean' | 'overdrive';
  gain: number; // 0..1
  tone: number; // 0..1
  reverb: number; // 0..1
  delay: number; // 0..1
  master: number; // 0..1
}

function createTubeCurve(drive: number, asymmetric: boolean): Float32Array<ArrayBuffer> {
  const n = 2048;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    if (asymmetric) {
      // Warm asymmetric tube overdrive (even + odd harmonics)
      const k = 4 + drive * 34;
      const shifted = x + 0.08 * drive;
      curve[i] = Math.tanh(k * shifted) - Math.tanh(0.08 * drive * k);
    } else {
      // Clean headroom with gentle analog warmth
      const k = 1.15 + drive * 2.2;
      curve[i] = Math.tanh(k * x) / Math.tanh(k);
    }
  }
  return curve;
}

function createRoomImpulseResponse(ctx: AudioContext, durationSec = 1.65, decay = 2.6): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let seed = ch === 0 ? 1337 : 7331;
    let lp = 0;
    for (let i = 0; i < length; i++) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      // Warm studio room damping
      lp = 0.28 * white + 0.72 * lp;
      const env = Math.pow(1 - i / length, decay);
      data[i] = lp * env;
    }
  }
  return impulse;
}

/**
 * Real-time Electric Guitar Amp + Cabinet Simulation + Pedalboard DSP Chain.
 * Signal path:
 * Input -> PreGain -> WaveShaper (Tube) -> Cab HPF (85Hz) -> Cab Body (180Hz)
 * -> Cab Presence (1.1kHz) -> Cab Speaker LPF (4.6kHz) -> Tone LPF
 * -> [Dry + Delay + Room Reverb] -> Master Gain -> Compressor/Limiter -> Destination
 */
export class GuitarEffectsChain {
  public readonly input: GainNode;
  private preGain: GainNode;
  private waveShaper: WaveShaperNode;
  private postDriveGain: GainNode;
  private cabHp: BiquadFilterNode;
  private cabBody: BiquadFilterNode;
  private cabMid: BiquadFilterNode;
  private cabLp: BiquadFilterNode;
  private toneFilter: BiquadFilterNode;

  private dryGain: GainNode;
  private delayNode: DelayNode;
  private delayFeedback: GainNode;
  private delayTone: BiquadFilterNode;
  private delayWet: GainNode;

  private convolver: ConvolverNode;
  private reverbWet: GainNode;

  private masterGain: GainNode;
  private limiter: DynamicsCompressorNode;

  constructor(private readonly ctx: AudioContext, initial: GuitarToneSettings) {
    this.input = ctx.createGain();
    this.preGain = ctx.createGain();
    this.waveShaper = ctx.createWaveShaper();
    this.waveShaper.oversample = '4x';
    this.postDriveGain = ctx.createGain();

    // 4x12 Cabinet simulation EQ
    this.cabHp = ctx.createBiquadFilter();
    this.cabHp.type = 'highpass';
    this.cabHp.frequency.value = 82;

    this.cabBody = ctx.createBiquadFilter();
    this.cabBody.type = 'peaking';
    this.cabBody.frequency.value = 185;
    this.cabBody.Q.value = 0.9;
    this.cabBody.gain.value = 2.5;

    this.cabMid = ctx.createBiquadFilter();
    this.cabMid.type = 'peaking';
    this.cabMid.frequency.value = 1150;
    this.cabMid.Q.value = 1.1;
    this.cabMid.gain.value = 2.0;

    this.cabLp = ctx.createBiquadFilter();
    this.cabLp.type = 'lowpass';
    this.cabLp.frequency.value = 4700;
    this.cabLp.Q.value = 0.7;

    this.toneFilter = ctx.createBiquadFilter();
    this.toneFilter.type = 'lowpass';

    this.dryGain = ctx.createGain();
    this.dryGain.gain.value = 0.95;

    // Analog-style delay send
    this.delayNode = ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.31;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.34;
    this.delayTone = ctx.createBiquadFilter();
    this.delayTone.type = 'lowpass';
    this.delayTone.frequency.value = 2600;
    this.delayWet = ctx.createGain();

    // Studio Room Reverb send
    this.convolver = ctx.createConvolver();
    this.convolver.buffer = createRoomImpulseResponse(ctx);
    this.reverbWet = ctx.createGain();

    this.masterGain = ctx.createGain();
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -6;
    this.limiter.knee.value = 8;
    this.limiter.ratio.value = 10;
    this.limiter.attack.value = 0.003;
    this.limiter.release.value = 0.12;

    // Wire amp core
    this.input.connect(this.preGain);
    this.preGain.connect(this.waveShaper);
    this.waveShaper.connect(this.postDriveGain);
    this.postDriveGain.connect(this.cabHp);
    this.cabHp.connect(this.cabBody);
    this.cabBody.connect(this.cabMid);
    this.cabMid.connect(this.cabLp);
    this.cabLp.connect(this.toneFilter);

    // Parallel Dry + Delay + Reverb bus
    this.toneFilter.connect(this.dryGain);
    this.dryGain.connect(this.masterGain);

    this.toneFilter.connect(this.delayNode);
    this.delayNode.connect(this.delayTone);
    this.delayTone.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayTone.connect(this.delayWet);
    this.delayWet.connect(this.masterGain);

    this.toneFilter.connect(this.convolver);
    this.convolver.connect(this.reverbWet);
    this.reverbWet.connect(this.masterGain);

    this.masterGain.connect(this.limiter);
    this.limiter.connect(ctx.destination);

    this.applySettings(initial);
  }

  public applySettings(settings: GuitarToneSettings) {
    const now = this.ctx.currentTime;
    const isOD = settings.mode === 'overdrive';
    const gain = Math.max(0, Math.min(1, settings.gain));
    const tone = Math.max(0, Math.min(1, settings.tone));
    const reverb = Math.max(0, Math.min(1, settings.reverb));
    const delay = Math.max(0, Math.min(1, settings.delay));
    const master = Math.max(0, Math.min(1, settings.master));

    this.waveShaper.curve = createTubeCurve(gain, isOD);
    this.preGain.gain.setTargetAtTime(isOD ? 1.8 + gain * 4.5 : 0.85 + gain * 0.65, now, 0.02);
    // Compensate overdrive loudness so switching Clean <-> Overdrive stays level-matched
    this.postDriveGain.gain.setTargetAtTime(isOD ? 0.42 : 0.92, now, 0.02);
    this.cabMid.gain.setTargetAtTime(isOD ? 4.0 : 1.0, now, 0.03);
    this.cabLp.frequency.setTargetAtTime(isOD ? 4100 : 5800, now, 0.03);

    // Tone knob sweeps from warm jazz 1.3kHz to bright sparkle 7.2kHz
    const toneFreq = 1300 * Math.pow(5.5, tone);
    this.toneFilter.frequency.setTargetAtTime(toneFreq, now, 0.02);

    this.delayWet.gain.setTargetAtTime(delay * 0.48, now, 0.02);
    this.reverbWet.gain.setTargetAtTime(reverb * 0.55, now, 0.02);
    this.masterGain.gain.setTargetAtTime(master * 0.9, now, 0.02);
  }
}
