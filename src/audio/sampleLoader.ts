export const SAMPLE_ZONES = [36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75] as const;

export type SampleEngineStatus = 'idle' | 'loading' | 'ready' | 'fallback';

class ElectricGuitarSampleLoader {
  private decodedCache = new Map<number, AudioBuffer>();
  private inflight = new Map<number, Promise<AudioBuffer | null>>();
  private status: SampleEngineStatus = 'idle';
  private forceFallback = false;
  private listeners = new Set<(status: SampleEngineStatus) => void>();

  public getStatus(): SampleEngineStatus {
    return this.forceFallback ? 'fallback' : this.status;
  }

  public setForceFallback(enabled: boolean) {
    this.forceFallback = enabled;
    this.notify();
  }

  public subscribe(listener: (status: SampleEngineStatus) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const st = this.getStatus();
    for (const l of this.listeners) l(st);
  }

  public findNearestZone(midi: number): { zoneMidi: number; playbackRate: number } {
    let bestZone: number = SAMPLE_ZONES[0];
    let minDist = Math.abs(midi - bestZone);
    for (const z of SAMPLE_ZONES) {
      const dist = Math.abs(midi - z);
      if (dist < minDist) {
        minDist = dist;
        bestZone = z;
      }
    }
    const playbackRate = Math.pow(2, (midi - bestZone) / 12);
    return { zoneMidi: bestZone, playbackRate };
  }

  public getCachedSample(midi: number): { buffer: AudioBuffer; playbackRate: number } | null {
    if (this.forceFallback) return null;
    const { zoneMidi, playbackRate } = this.findNearestZone(midi);
    const buf = this.decodedCache.get(zoneMidi);
    if (!buf) return null;
    return { buffer: buf, playbackRate };
  }

  public async loadZone(ctx: AudioContext, zoneMidi: number): Promise<AudioBuffer | null> {
    if (this.forceFallback) return null;
    const cached = this.decodedCache.get(zoneMidi);
    if (cached) return cached;

    const existing = this.inflight.get(zoneMidi);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const base = (import.meta.env.BASE_URL || './').replace(/\/?$/, '/');
        const res = await fetch(`${base}samples/eg-${zoneMidi}.mp3`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf);
        this.decodedCache.set(zoneMidi, audioBuf);
        if (this.decodedCache.size >= 4 && this.status !== 'ready') {
          this.status = 'ready';
          this.notify();
        }
        return audioBuf;
      } catch {
        if (this.decodedCache.size === 0) {
          this.status = 'fallback';
          this.notify();
        }
        return null;
      } finally {
        this.inflight.delete(zoneMidi);
      }
    })();

    this.inflight.set(zoneMidi, promise);
    return promise;
  }

  public preloadAll(ctx: AudioContext) {
    if (this.forceFallback || this.status === 'ready' || this.status === 'loading') return;
    this.status = 'loading';
    this.notify();
    Promise.allSettled(SAMPLE_ZONES.map((z) => this.loadZone(ctx, z))).then(() => {
      this.status = this.decodedCache.size > 0 ? 'ready' : 'fallback';
      this.notify();
    });
  }
}

export const sampleLoader = new ElectricGuitarSampleLoader();
