import { buildScaleContext, computeScaleFretNodes } from './scales';
import { createNote, normalizePitchClass } from './notes';
import type { FretNode, PitchClass, PositionBox, ScaleDefinition, TuningConfig } from './types';

const CAGED_SHAPES: readonly ('C' | 'A' | 'G' | 'E' | 'D')[] = ['E', 'D', 'C', 'A', 'G'];

/**
 * Compute 5 tuning-agnostic CAGED position boxes covering the full 12-fret octave.
 * Each box has an ergonomic 4-to-5 fret span anchored relative to the lowest root
 * on the 6th string (stringIndex 0), ensuring seamless overlap across any TuningConfig.
 */
export function computeCagedPositions(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  root: PitchClass,
  scale: ScaleDefinition,
): PositionBox[] {
  const allNodes = computeScaleFretNodes(tuning, fretCount, root, scale);
  const lowStringOpenPc = normalizePitchClass(tuning.openStringMidi[0]);
  const baseRootFret = ((root - lowStringOpenPc) % 12 + 12) % 12;

  // Classic CAGED 5-zone offsets relative to the E-shape root on the 6th string:
  // E-shape: [r-1 .. r+3], D-shape: [r+1 .. r+5], C-shape: [r+4 .. r+8],
  // A-shape: [r+6 .. r+10], G-shape: [r+8 .. r+12]
  const rawOffsets: Array<{ shape: 'C' | 'A' | 'G' | 'E' | 'D'; startOff: number; endOff: number }> = [
    { shape: 'E', startOff: -1, endOff: 3 },
    { shape: 'D', startOff: 1, endOff: 5 },
    { shape: 'C', startOff: 4, endOff: 8 },
    { shape: 'A', startOff: 6, endOff: 10 },
    { shape: 'G', startOff: 8, endOff: 12 },
  ];

  // Shift each box by multiples of 12 so its primary window stays cleanly in [0..16]
  const positioned = rawOffsets.map(({ shape, startOff, endOff }) => {
    let startFret = baseRootFret + startOff;
    let endFret = baseRootFret + endOff;

    if (startFret < 0 && endFret < 3) {
      startFret += 12;
      endFret += 12;
    } else if (startFret < 0) {
      startFret = 0;
    }
    if (startFret >= 12) {
      startFret -= 12;
      endFret -= 12;
    }
    startFret = Math.max(0, startFret);
    endFret = Math.min(fretCount, Math.max(startFret + 3, endFret));

    const nodes = allNodes.filter((n) => n.fret >= startFret && n.fret <= endFret);
    return { shape, startFret, endFret, nodes };
  });

  // Sort ascending up the neck for intuitive left-to-right navigation
  positioned.sort((a, b) => a.startFret - b.startFret);

  return positioned.map((item, idx) => ({
    id: `caged-${item.shape.toLowerCase()}`,
    system: 'caged',
    index: idx,
    label: `Pos ${idx + 1} (${item.shape}-Shape)`,
    labelZh: `把位 ${idx + 1} · ${item.shape} 指型 (${item.startFret}–${item.endFret}品)`,
    cagedShape: item.shape,
    startFret: item.startFret,
    endFret: item.endFret,
    nodes: item.nodes,
  }));
}

/**
 * Combine an active CAGED box with its adjacent next box for smooth horizontal neck linking.
 */
export function combineAdjacentPositions(boxes: readonly PositionBox[], index: number): PositionBox | null {
  if (boxes.length === 0) return null;
  const safeIdx = ((index % boxes.length) + boxes.length) % boxes.length;
  const a = boxes[safeIdx];
  const b = boxes[(safeIdx + 1) % boxes.length];

  const nodeMap = new Map<string, FretNode>();
  for (const n of [...a.nodes, ...b.nodes]) {
    nodeMap.set(`${n.stringIndex}-${n.fret}`, n);
  }
  const mergedNodes = Array.from(nodeMap.values());
  const frets = mergedNodes.map((n) => n.fret);
  const startFret = frets.length > 0 ? Math.min(...frets) : a.startFret;
  const endFret = frets.length > 0 ? Math.max(...frets) : a.endFret;

  return {
    id: `${a.id}-plus-${b.id}`,
    system: a.system,
    index: safeIdx,
    label: `${a.label} + ${b.label}`,
    labelZh: `${a.cagedShape ?? a.index + 1} + ${b.cagedShape ?? b.index + 1} 双把位串联`,
    cagedShape: a.cagedShape,
    startFret,
    endFret,
    nodes: mergedNodes,
  };
}

/**
 * Compute dynamic 3NPS (3 Notes Per String) positions for any TuningConfig and any ScaleDefinition.
 * - For 7-note scales: produces 7 authentic 3-notes-per-string patterns anchored on each degree on string 6.
 * - For 5/6/8-note scales: adapts gracefully (2 NPS for 5-note pentatonic, 3 NPS for >=6-note scales).
 */
export function compute3NpsPositions(
  tuning: TuningConfig,
  fretCount: 22 | 24,
  root: PitchClass,
  scale: ScaleDefinition,
): PositionBox[] {
  const { notes: scaleNotes } = buildScaleContext(root, scale);
  const nps = scaleNotes.length <= 5 ? 2 : 3;
  const numDegrees = scaleNotes.length;
  const lowStringOpen = tuning.openStringMidi[0];

  const rawBoxes: Array<{
    degreeIdx: number;
    startFret: number;
    endFret: number;
    nodes: FretNode[];
  }> = [];

  for (let startDeg = 0; startDeg < numDegrees; startDeg++) {
    const startNote = scaleNotes[startDeg];
    const openPc = normalizePitchClass(lowStringOpen);
    let firstFret = ((startNote.pitchClass - openPc) % 12 + 12) % 12;
    if (firstFret > 11) firstFret -= 12;

    const nodes: FretNode[] = [];
    let currentMidi = lowStringOpen + firstFret;

    for (let s = 0; s < tuning.openStringMidi.length; s++) {
      const openMidi = tuning.openStringMidi[s];
      let minMidi = s === 0 ? currentMidi : Math.max(openMidi, currentMidi + 1);
      let picked = 0;

      for (let midi = minMidi; midi <= openMidi + fretCount && picked < nps; midi++) {
        const pc = normalizePitchClass(midi);
        const sn = scaleNotes.find((n) => n.pitchClass === pc);
        if (sn) {
          nodes.push({
            stringIndex: s,
            fret: midi - openMidi,
            note: createNote(midi, sn.spelling),
            semitonesFromRoot: sn.semitones,
            intervalLabel: sn.intervalLabel,
            degreeLabel: sn.degreeLabel,
            role: sn.role,
            isCharacteristic: sn.isCharacteristic,
          });
          currentMidi = midi;
          picked++;
        }
      }
    }

    if (nodes.length > 0) {
      const frets = nodes.map((n) => n.fret);
      rawBoxes.push({
        degreeIdx: startDeg,
        startFret: Math.min(...frets),
        endFret: Math.max(...frets),
        nodes,
      });
    }
  }

  rawBoxes.sort((a, b) => a.startFret - b.startFret);

  return rawBoxes.map((b, idx) => ({
    id: `3nps-${idx + 1}`,
    system: '3nps',
    index: idx,
    label: `${nps}NPS #${idx + 1}`,
    labelZh: `${nps}NPS 把位 ${idx + 1} (${b.startFret}–${b.endFret}品)`,
    startFret: b.startFret,
    endFret: b.endFret,
    nodes: b.nodes,
  }));
}

export { CAGED_SHAPES };
