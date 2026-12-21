import { ensureAudioUnlocked } from '../../audio';
import { midiToFrequency } from '../../theory';
import { PitchSmoother, type SmoothedPitchResult } from './pitchSmoother';
import { computeRms, detectPitchYIN, synthesizeGuitarTestWaveform } from './yinDetector';

export type TunerStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'simulated'
  | 'permission-denied'
  | 'no-device'
  | 'unsupported';

export interface TunerSnapshot {
  status: TunerStatus;
  usingWorklet: boolean;
  pitch: SmoothedPitchResult | null;
  rms: number;
  errorMessageZh: string | null;
  simulatedMidi: number | null;
}

const WORKLET_PROCESSOR_CODE = `
class FretLabPitchWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufSize = 2048;
    this.ring = new Float32Array(this.bufSize);
    this.writeIdx = 0;
    this.hopCounter = 0;
  }
  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const ch = input[0];
    for (let i = 0; i < ch.length; i++) {
      this.ring[this.writeIdx] = ch[i];
      this.writeIdx = (this.writeIdx + 1) % this.bufSize;
    }
    this.hopCounter += ch.length;
    if (this.hopCounter >= 512) {
      this.hopCounter = 0;
      const ordered = new Float32Array(this.bufSize);
      const firstPart = this.bufSize - this.writeIdx;
      ordered.set(this.ring.subarray(this.writeIdx), 0);
      ordered.set(this.ring.subarray(0, this.writeIdx), firstPart);
      this.port.postMessage(ordered);
    }
    return true;
  }
}
registerProcessor('fretlab-pitch-worklet', FretLabPitchWorklet);
`;

class RealTimeTunerService {
  private status: TunerStatus = 'idle';
  private usingWorklet = false;
  private pitch: SmoothedPitchResult | null = null;
  private rms = 0;
  private errorMessageZh: string | null = null;
  private simulatedMidi: number | null = null;

  private stream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private hpf: BiquadFilterNode | null = null;
  private lpf: BiquadFilterNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private analyserBuffer: Float32Array<ArrayBuffer> | null = null;
  private rafId: number | null = null;
  private simTimerId: number | null = null;
  private simPhase = 0;

  private smoother = new PitchSmoother(5);
  private listeners = new Set<(snap: TunerSnapshot) => void>();
  private workletLoadedCtx: WeakSet<AudioContext> = new WeakSet();

  public getSnapshot(): TunerSnapshot {
    return {
      status: this.status,
      usingWorklet: this.usingWorklet,
      pitch: this.pitch,
      rms: this.rms,
      errorMessageZh: this.errorMessageZh,
      simulatedMidi: this.simulatedMidi,
    };
  }

  public subscribe(listener: (snap: TunerSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  private emit() {
    const snap = this.getSnapshot();
    for (const l of this.listeners) l(snap);
  }

  private processSamples(samples: Float32Array, sampleRate: number) {
    this.rms = computeRms(samples);
    const raw = detectPitchYIN(samples, sampleRate, {
      minFreqHz: 58,
      maxFreqHz: 1450,
      rmsThreshold: 0.012,
    });
    this.pitch = this.smoother.push(raw);
    this.emit();
  }

  public async startMicrophone(): Promise<void> {
    this.stop();
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.status = 'unsupported';
      this.errorMessageZh = '当前浏览器不支持麦克风音频采集，可点击「模拟电吉他输入」体验实时调音与判题。';
      this.emit();
      return;
    }

    this.status = 'requesting';
    this.errorMessageZh = null;
    this.emit();

    try {
      const ctx = await ensureAudioUnlocked();
      if (!ctx) throw new Error('AudioContext unavailable');

      // Disable browser voice DSP so guitar harmonics & sustain stay clean
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      this.stream = stream;

      const source = ctx.createMediaStreamSource(stream);
      const hpf = ctx.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.value = 60;

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 1500;

      source.connect(hpf);
      hpf.connect(lpf);

      this.sourceNode = source;
      this.hpf = hpf;
      this.lpf = lpf;

      // Primary path: AudioWorklet; automatic fallback: AnalyserNode
      let workletOk = false;
      if (ctx.audioWorklet) {
        try {
          if (!this.workletLoadedCtx.has(ctx)) {
            const blob = new Blob([WORKLET_PROCESSOR_CODE], {
              type: 'application/javascript',
            });
            const url = URL.createObjectURL(blob);
            await ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);
            this.workletLoadedCtx.add(ctx);
          }
          const wn = new AudioWorkletNode(ctx, 'fretlab-pitch-worklet');
          wn.port.onmessage = (ev: MessageEvent<Float32Array>) => {
            if (this.status === 'listening') {
              this.processSamples(ev.data, ctx.sampleRate);
            }
          };
          lpf.connect(wn);
          this.workletNode = wn;
          this.usingWorklet = true;
          workletOk = true;
        } catch {
          workletOk = false;
        }
      }

      if (!workletOk) {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        lpf.connect(analyser);
        this.analyserNode = analyser;
        this.analyserBuffer = new Float32Array(new ArrayBuffer(2048 * 4));
        this.usingWorklet = false;

        const poll = () => {
          if (this.status !== 'listening' || !this.analyserNode || !this.analyserBuffer) return;
          this.analyserNode.getFloatTimeDomainData(this.analyserBuffer);
          this.processSamples(this.analyserBuffer, ctx.sampleRate);
          this.rafId = window.requestAnimationFrame(poll);
        };
        this.rafId = window.requestAnimationFrame(poll);
      }

      this.status = 'listening';
      this.emit();
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        this.status = 'permission-denied';
        this.errorMessageZh = '麦克风权限未授权：请允许浏览器访问麦克风，或直接切换「模拟电吉他输入」继续练习。';
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        this.status = 'no-device';
        this.errorMessageZh = '未检测到麦克风或音频接口：已支持「模拟电吉他输入」零设备无缝体验 YIN 调音与实弹判题。';
      } else {
        this.status = 'no-device';
        this.errorMessageZh = '无法开启麦克风采集（当前环境无可用录音设备），请使用「模拟电吉他输入」体验完整实时收音管道。';
      }
      this.emit();
    }
  }

  /**
   * Built-in Simulated Electric Guitar Input:
   * Synthesizes a realistic harmonic-rich guitar waveform (with slight natural micro-drift)
   * and feeds it directly into the EXACT SAME YIN + PitchSmoother pipeline!
   */
  public startSimulatedInput(midi = 69, centsDrift = 0) {
    this.stop();
    this.status = 'simulated';
    this.usingWorklet = false;
    this.errorMessageZh = null;
    this.simulatedMidi = midi;
    this.simPhase = 0;

    const feedFrame = () => {
      if (this.status !== 'simulated' || this.simulatedMidi === null) return;
      const baseFreq = midiToFrequency(this.simulatedMidi);
      // Gentle natural string shimmer (±1.5 cents) + optional drift
      const shimmerCents = centsDrift + Math.sin(this.simPhase) * 1.4;
      this.simPhase += 0.35;
      const freq = baseFreq * Math.pow(2, shimmerCents / 1200);
      const buf = synthesizeGuitarTestWaveform(freq, 44100, 2048, 0.015);
      this.processSamples(buf, 44100);
    };

    feedFrame();
    this.simTimerId = window.setInterval(feedFrame, 75);
  }

  public setSimulatedMidi(midi: number, centsDrift = 0) {
    if (this.status !== 'simulated') {
      this.startSimulatedInput(midi, centsDrift);
      return;
    }
    this.simulatedMidi = midi;
    this.smoother.reset();
    const freq = midiToFrequency(midi) * Math.pow(2, centsDrift / 1200);
    const buf = synthesizeGuitarTestWaveform(freq, 44100, 2048, 0.015);
    this.processSamples(buf, 44100);
  }

  public stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.simTimerId !== null) {
      window.clearInterval(this.simTimerId);
      this.simTimerId = null;
    }
    try {
      this.workletNode?.disconnect();
      this.analyserNode?.disconnect();
      this.lpf?.disconnect();
      this.hpf?.disconnect();
      this.sourceNode?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    if (this.stream) {
      for (const t of this.stream.getTracks()) t.stop();
    }
    this.stream = null;
    this.sourceNode = null;
    this.hpf = null;
    this.lpf = null;
    this.workletNode = null;
    this.analyserNode = null;
    this.analyserBuffer = null;
    this.smoother.reset();
    this.status = 'idle';
    this.pitch = null;
    this.rms = 0;
    this.simulatedMidi = null;
    this.emit();
  }
}

export const tunerService = new RealTimeTunerService();
