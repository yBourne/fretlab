import { midiToFrequency } from '../theory';

const bufferCache = new Map<string, AudioBuffer>();

/**
 * Pure Web Audio Karplus-Strong physical plucked-string synthesis fallback.
 * Guarantees instant, musical electric guitar DI tone even offline or before samples finish loading.
 */
export function synthesizeKarplusStrongBuffer(
  ctx: AudioContext,
  midi: number,
  durationSec = 1.9,
): AudioBuffer {
  const key = `${ctx.sampleRate}:${midi}:${durationSec}`;
  const cached = bufferCache.get(key);
  if (cached) return cached;

  const sr = ctx.sampleRate;
  const totalSamples = Math.floor(sr * durationSec);
  const buffer = ctx.createBuffer(1, totalSamples, sr);
  const out = buffer.getChannelData(0);

  const freq = midiToFrequency(midi);
  const delayF = sr / freq;
  const delayI = Math.max(2, Math.floor(delayF));
  const frac = delayF - delayI;

  // Deterministic PRNG for consistent pluck timbre
  let seed = (midi * 2654435761) >>> 0;
  const rand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  const exc = new Float32Array(delayI);
  let prev = 0;
  const alpha = 0.38 + 0.22 * Math.min(1, Math.max(0, (midi - 36) / 40));
  for (let i = 0; i < delayI; i++) {
    prev = alpha * rand() + (1 - alpha) * prev;
    exc[i] = prev;
  }

  const pickDelay = Math.max(1, Math.floor(delayI * 0.21));
  const ring = new Float32Array(delayI);
  let peak = 0;
  for (let i = 0; i < delayI; i++) {
    const v = exc[i] - 0.62 * (i >= pickDelay ? exc[i - pickDelay] : 0);
    ring[i] = v;
    if (Math.abs(v) > peak) peak = Math.abs(v);
  }
  const invPeak = peak > 0 ? 1 / peak : 1;
  for (let i = 0; i < delayI; i++) ring[i] *= invPeak;

  const decay = 0.9962 - 0.0018 * Math.max(0, (midi - 36) / 40);
  const apCoeff = (1 - frac) / (1 + frac);
  const pickupDelay = Math.max(1, Math.floor(delayI * 0.14));

  let idx = 0;
  let lpPrev = 0;
  let apPrev = 0;
  let dcX = 0;
  let dcY = 0;
  const attackSamples = Math.floor(0.003 * sr);
  const releaseStart = Math.floor((durationSec - 0.16) * sr);
  let maxOut = 0;

  for (let n = 0; n < totalSamples; n++) {
    const cur = ring[idx];
    const nxt = ring[(idx + 1) % delayI];
    const avg = 0.52 * cur + 0.48 * nxt;
    const apOut = apCoeff * (avg - apPrev) + lpPrev;
    lpPrev = avg;
    apPrev = apOut;

    const pickupIdx = (idx - pickupDelay + delayI) % delayI;
    const raw = cur - 0.34 * ring[pickupIdx];
    const y = raw - dcX + 0.995 * dcY;
    dcX = raw;
    dcY = y;

    let env = 1;
    if (n < attackSamples) env = n / attackSamples;
    else if (n > releaseStart) env = Math.max(0, (totalSamples - n) / (totalSamples - releaseStart));

    const sample = y * env;
    out[n] = sample;
    if (Math.abs(sample) > maxOut) maxOut = Math.abs(sample);

    ring[idx] = apOut * decay;
    idx = (idx + 1) % delayI;
  }

  const norm = maxOut > 0 ? 0.85 / maxOut : 1;
  for (let n = 0; n < totalSamples; n++) {
    out[n] *= norm;
  }

  if (bufferCache.size > 48) {
    const firstKey = bufferCache.keys().next().value;
    if (firstKey) bufferCache.delete(firstKey);
  }
  bufferCache.set(key, buffer);
  return buffer;
}
