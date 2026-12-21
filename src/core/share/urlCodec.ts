import type { GuitarToneSettings } from '../../audio';
import type { DrumGrooveId } from '../../data/progressionTemplates';
import type {
  FretCoordinate,
  HarmonyFunctionType,
  LabelMode,
  PitchClass,
  PositionSystem,
} from '../../theory';
import type { AppSpace, WorkbenchSubView } from '../../store/useAppStore';

export interface ShareableWorkbenchState {
  v: 1;
  space: AppSpace;
  subView: WorkbenchSubView;
  tuningIdOrMidi: string | number[];
  fretCount: 22 | 24;
  leftHanded: boolean;
  labelMode: LabelMode;
  root: PitchClass;
  scaleId: string;
  positionSystem: PositionSystem;
  positionIndex: number;
  chordQualityId: string;
  voicingIndex: number;
  overlayScale: boolean;
  bpm: number;
  groove: DrumGrooveId;
  toneSettings: GuitarToneSettings;
  bars?: Array<{
    root: PitchClass;
    qualityId: string;
    roman: string;
    fn: HarmonyFunctionType;
    beats: number;
  }>;
  customPins?: FretCoordinate[];
}

interface CompactWirePayload {
  v: 1;
  sp: AppSpace;
  sv: WorkbenchSubView;
  tu: string | number[];
  fc: 22 | 24;
  lh: 0 | 1;
  lm: LabelMode;
  r: PitchClass;
  sc: string;
  ps: PositionSystem;
  pi: number;
  cq: string;
  vi: number;
  ov: 0 | 1;
  bp: number;
  gr: DrumGrooveId;
  tn: [0 | 1, number, number, number, number, number];
  pb?: Array<[PitchClass, string, string, HarmonyFunctionType, number]>;
  cp?: Array<[number, number]>;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url: string): string {
  const norm = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (norm.length % 4)) % 4;
  const padded = norm + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/**
 * Encode full Workbench state into a compact stateless URL token (no backend required).
 */
export function encodeShareState(state: ShareableWorkbenchState): string {
  const wire: CompactWirePayload = {
    v: 1,
    sp: state.space,
    sv: state.subView,
    tu: state.tuningIdOrMidi,
    fc: state.fretCount,
    lh: state.leftHanded ? 1 : 0,
    lm: state.labelMode,
    r: state.root,
    sc: state.scaleId,
    ps: state.positionSystem,
    pi: state.positionIndex,
    cq: state.chordQualityId,
    vi: state.voicingIndex,
    ov: state.overlayScale ? 1 : 0,
    bp: state.bpm,
    gr: state.groove,
    tn: [
      state.toneSettings.mode === 'overdrive' ? 1 : 0,
      Math.round(state.toneSettings.gain * 100),
      Math.round(state.toneSettings.tone * 100),
      Math.round(state.toneSettings.reverb * 100),
      Math.round(state.toneSettings.delay * 100),
      Math.round(state.toneSettings.master * 100),
    ],
  };

  if (state.bars && state.bars.length > 0 && state.subView === 'progression') {
    wire.pb = state.bars.map((b) => [b.root, b.qualityId, b.roman, b.fn, b.beats]);
  }
  if (state.customPins && state.customPins.length > 0 && state.subView === 'explorer') {
    wire.cp = state.customPins.map((p) => [p.stringIndex, p.fret]);
  }

  return toBase64Url(JSON.stringify(wire));
}

export function buildShareUrl(baseHref: string, state: ShareableWorkbenchState): string {
  const token = encodeShareState(state);
  const cleanBase = baseHref.split('#')[0].split('?')[0];
  return `${cleanBase}#s=${token}`;
}

/**
 * Safely decode a URL hash (`#s=...`), query (`?s=...`), or raw token into Workbench state.
 * Never throws on malformed/tampered input; returns null so the app falls back gracefully.
 */
export function decodeShareState(input: string | null | undefined): ShareableWorkbenchState | null {
  if (!input || typeof input !== 'string') return null;

  let token = input.trim();
  const hashMatch = token.match(/[#?&]s=([A-Za-z0-9\-_]+)/);
  if (hashMatch) {
    token = hashMatch[1];
  } else if (token.startsWith('s=')) {
    token = token.slice(2);
  }
  if (!token || !/^[A-Za-z0-9\-_]+$/.test(token)) return null;

  try {
    const json = fromBase64Url(token);
    const w = JSON.parse(json) as Partial<CompactWirePayload>;
    if (!w || w.v !== 1) return null;

    const validSpaces: AppSpace[] = ['workbench', 'learning', 'atlas'];
    const validSubViews: WorkbenchSubView[] = ['explorer', 'scales', 'chords', 'progression', 'circle'];
    const validLabels: LabelMode[] = ['note', 'interval', 'degree'];
    const validPos: PositionSystem[] = ['full', 'caged', '3nps'];

    const space: AppSpace = validSpaces.includes(w.sp as AppSpace) ? (w.sp as AppSpace) : 'workbench';
    const subView: WorkbenchSubView = validSubViews.includes(w.sv as WorkbenchSubView)
      ? (w.sv as WorkbenchSubView)
      : 'scales';
    const root =
      typeof w.r === 'number' && w.r >= 0 && w.r <= 11 ? (Math.round(w.r) as PitchClass) : 9;

    const tnArr = Array.isArray(w.tn) && w.tn.length >= 6 ? w.tn : [0, 35, 68, 28, 14, 80];
    const clamp01 = (pct: number) => Math.max(0, Math.min(1, Number(pct) / 100));

    const tuningIdOrMidi: string | number[] =
      typeof w.tu === 'string'
        ? w.tu
        : Array.isArray(w.tu) && w.tu.length === 6 && w.tu.every((n) => typeof n === 'number')
          ? w.tu
          : 'standard-e';

    return {
      v: 1,
      space,
      subView,
      tuningIdOrMidi,
      fretCount: w.fc === 22 ? 22 : 24,
      leftHanded: w.lh === 1,
      labelMode: validLabels.includes(w.lm as LabelMode) ? (w.lm as LabelMode) : 'note',
      root,
      scaleId: typeof w.sc === 'string' ? w.sc : 'dorian',
      positionSystem: validPos.includes(w.ps as PositionSystem) ? (w.ps as PositionSystem) : 'caged',
      positionIndex: typeof w.pi === 'number' && w.pi >= 0 ? Math.round(w.pi) : 0,
      chordQualityId: typeof w.cq === 'string' ? w.cq : 'm7',
      voicingIndex: typeof w.vi === 'number' && w.vi >= 0 ? Math.round(w.vi) : 0,
      overlayScale: w.ov === 1,
      bpm: typeof w.bp === 'number' ? Math.max(40, Math.min(240, Math.round(w.bp))) : 108,
      groove: (w.gr as DrumGrooveId) ?? 'rock',
      toneSettings: {
        mode: tnArr[0] === 1 ? 'overdrive' : 'clean',
        gain: clamp01(tnArr[1]),
        tone: clamp01(tnArr[2]),
        reverb: clamp01(tnArr[3]),
        delay: clamp01(tnArr[4]),
        master: clamp01(tnArr[5]),
      },
      bars: Array.isArray(w.pb)
        ? w.pb
            .filter((b) => Array.isArray(b) && b.length >= 5)
            .map((b) => ({
              root: (Math.max(0, Math.min(11, Math.round(b[0]))) as PitchClass),
              qualityId: String(b[1]),
              roman: String(b[2]),
              fn: b[3],
              beats: Math.max(1, Math.min(8, Number(b[4]) || 4)),
            }))
        : undefined,
      customPins: Array.isArray(w.cp)
        ? w.cp
            .filter((p) => Array.isArray(p) && p.length === 2)
            .map((p) => ({
              stringIndex: Math.max(0, Math.min(5, Math.round(p[0]))),
              fret: Math.max(0, Math.min(24, Math.round(p[1]))),
            }))
        : undefined,
    };
  } catch {
    return null;
  }
}
