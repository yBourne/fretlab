import { describe, expect, it } from 'vitest';
import {
  doesDetectedPitchMatch,
  generateChordEarQuestion,
  generateFretboardNoteQuestion,
  generateIntervalEarQuestion,
  generateScalePitchQuestion,
} from '../../src/core/drills/drillEngine';
import {
  buildShareUrl,
  decodeShareState,
  encodeShareState,
  type ShareableWorkbenchState,
} from '../../src/core/share/urlCodec';
import { createEmptyLearningProgress } from '../../src/core/storage/learningProgress';
import {
  createEmptyPracticeStats,
  deserializePracticeStats,
  getTopWeakSpots,
  recordDrillOutcome,
} from '../../src/core/storage/practiceStats';
import {
  createEmptyPresets,
  createFullBackupJson,
  validateBackupJson,
} from '../../src/core/storage/presetsStorage';
import { getTuningById } from '../../src/theory';

describe('M4 Drills, Practice Stats, JSON Backup Schema & Stateless URL Share Codec', () => {
  it('generates valid questions across all 4 drills and grades pitch matches accurately', () => {
    const std = getTuningById('standard-e');
    let seed = 42;
    const rng = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    const qNote = generateFretboardNoteQuestion(std, 24, 'low-3', '0-5', rng);
    expect(qNote.stringIndex).toBeLessThanOrEqual(2);
    expect(qNote.fret).toBeLessThanOrEqual(5);
    expect(doesDetectedPitchMatch(qNote.targetMidi, qNote.targetPc, qNote.targetMidi)).toBe(true);
    expect(doesDetectedPitchMatch(qNote.targetMidi + 12, qNote.targetPc)).toBe(true);

    const qIv = generateIntervalEarQuestion(std, rng);
    expect(qIv.options.length).toBe(4);
    expect(qIv.options.some((o) => o.semitones === qIv.semitones)).toBe(true);

    const qCh = generateChordEarQuestion(rng);
    expect(qCh.options.length).toBe(4);
    expect(qCh.options.some((o) => o.qualityId === qCh.qualityId)).toBe(true);
    expect(qCh.midiNotes.length).toBeGreaterThanOrEqual(2);

    const qSc = generateScalePitchQuestion(rng);
    expect(qSc.targets.length).toBe(3);
  });

  it('tracks practice mastery stats, streaks, weak spots, and restores safely from JSON', () => {
    let stats = createEmptyPracticeStats();
    stats = recordDrillOutcome(stats, 'fretboard-note', true, 'zone:中把位', '指板认音 · 中把位');
    stats = recordDrillOutcome(stats, 'fretboard-note', true, 'zone:中把位', '指板认音 · 中把位');
    stats = recordDrillOutcome(stats, 'interval-ear', false, 'interval:b5', '音程辨识 · 三全音 (b5)');
    stats = recordDrillOutcome(stats, 'interval-ear', false, 'interval:b5', '音程辨识 · 三全音 (b5)');

    expect(stats.byDrill['fretboard-note'].bestStreak).toBe(2);
    expect(stats.byDrill['fretboard-note'].highScore).toBe(200);
    expect(stats.totalSessions).toBe(4);

    const weak = getTopWeakSpots(stats, 3);
    expect(weak[0].key).toBe('interval:b5');
    expect(weak[0].missRate).toBe(100);

    const restored = deserializePracticeStats(JSON.stringify(stats));
    expect(restored.totalSessions).toBe(4);
    expect(deserializePracticeStats('not-valid-json').totalSessions).toBe(0);
  });

  it('exports and strictly validates JSON backup schema with clear Chinese rejection errors', () => {
    const validJson = createFullBackupJson({
      presets: {
        ...createEmptyPresets(),
        tunings: [
          {
            id: 'tu-1',
            name: 'Drop B Custom',
            openStringMidi: [35, 42, 47, 52, 56, 61],
            createdAt: 1700000000000,
          },
        ],
      },
      bookmarks: [],
      learningProgress: {
        ...createEmptyLearningProgress(),
        completedLessonIds: ['l1-1', 'l1-2'],
      },
      practiceStats: createEmptyPracticeStats(),
    });

    const ok = validateBackupJson(validJson);
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.bundle.presets.tunings[0].name).toBe('Drop B Custom');
      expect(ok.bundle.learningProgress.completedLessonIds).toEqual(['l1-1', 'l1-2']);
    }

    // Reject malformed syntax
    const badSyntax = validateBackupJson('{bad');
    expect(badSyntax.ok).toBe(false);

    // Reject wrong app identifier
    const wrongApp = validateBackupJson(JSON.stringify({ app: 'Other', schemaVersion: 1 }));
    expect(wrongApp.ok).toBe(false);

    // Reject out-of-range MIDI tuning
    const badMidi = validateBackupJson(
      JSON.stringify({
        app: 'FretLab',
        schemaVersion: 1,
        presets: {
          schemaVersion: 1,
          tunings: [{ id: 'x', name: 'Unsafe', openStringMidi: [5, 45, 50, 55, 59, 64] }],
          progressions: [],
          tones: [],
        },
      }),
    );
    expect(badMidi.ok).toBe(false);
  });

  it('round-trips complete Workbench state through compressed URL sharing and handles malformed tokens safely', () => {
    const sampleState: ShareableWorkbenchState = {
      v: 1,
      space: 'workbench',
      subView: 'progression',
      tuningIdOrMidi: [38, 45, 50, 55, 59, 64], // Drop D custom array
      fretCount: 22,
      leftHanded: true,
      labelMode: 'interval',
      root: 2,
      scaleId: 'phrygian-dominant',
      positionSystem: '3nps',
      positionIndex: 2,
      chordQualityId: '7flat9',
      voicingIndex: 1,
      overlayScale: true,
      bpm: 132,
      groove: 'funk',
      toneSettings: {
        mode: 'overdrive',
        gain: 0.72,
        tone: 0.65,
        reverb: 0.25,
        delay: 0.18,
        master: 0.85,
      },
      bars: [
        { root: 2, qualityId: 'm7', roman: 'ii7', fn: 'subdominant', beats: 4 },
        { root: 1, qualityId: '7', roman: 'bII7', fn: 'tritone-sub', beats: 4 },
      ],
    };

    const url = buildShareUrl('http://127.0.0.1:5173/', sampleState);
    expect(url).toContain('#s=');
    expect(encodeShareState(sampleState).length).toBeLessThan(500);

    const decoded = decodeShareState(url);
    expect(decoded).not.toBeNull();
    expect(decoded!.subView).toBe('progression');
    expect(decoded!.tuningIdOrMidi).toEqual([38, 45, 50, 55, 59, 64]);
    expect(decoded!.leftHanded).toBe(true);
    expect(decoded!.scaleId).toBe('phrygian-dominant');
    expect(decoded!.toneSettings.mode).toBe('overdrive');
    expect(decoded!.toneSettings.gain).toBeCloseTo(0.72, 2);
    expect(decoded!.bars?.length).toBe(2);
    expect(decoded!.bars?.[1].roman).toBe('bII7');

    // Malformed / truncated / garbage tokens safely return null without throwing
    expect(decodeShareState('')).toBeNull();
    expect(decodeShareState('#s=!!!invalid!!!')).toBeNull();
    expect(decodeShareState('#s=eyJ2Ijo5OTl9')).toBeNull();
  });
});
