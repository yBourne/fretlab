import React, { useCallback, useEffect, useMemo } from 'react';
import { CircleDot, Compass, Layers, Music2, Repeat } from 'lucide-react';
import { backingEngine, guitarSynth, type PlayableFretNote } from '../../audio';
import {
  buildScaleContext,
  combineAdjacentPositions,
  compute3NpsPositions,
  computeArpeggioNodes,
  computeCagedPositions,
  computeChordScaleOverlay,
  computeScaleFretNodes,
  createNote,
  findChordsFromFrets,
  formatChordSymbol,
  formatUnicodeAccidental,
  generateChordVoicings,
  getChordQualityById,
  getIntervalInfo,
  getScaleById,
  intervalBetween,
  normalizePitchClass,
  spellIntervals,
  type FretNode,
  type PitchClass,
} from '../../theory';
import { useAppStore, type WorkbenchSubView } from '../../store/useAppStore';
import { AudioControlBar } from '../audio/AudioControlBar';
import { FretboardSVG } from '../fretboard/FretboardSVG';
import { LEGEND_ITEMS, ROLE_STYLES } from '../fretboard/roleColors';
import { NotationPanel } from '../notation/NotationPanel';
import type { NotationEntry } from '../notation/TabNotationSVG';
import { PresentationMode } from '../presentation/PresentationMode';
import { ChordsPanel } from './ChordsPanel';
import { CircleOfFifthsPanel } from './CircleOfFifthsPanel';
import { ExplorerPanel } from './ExplorerPanel';
import { GuitarToolbar } from './GuitarToolbar';
import { ProgressionPanel } from './ProgressionPanel';
import { ScalesPanel } from './ScalesPanel';

export const TheoryWorkbench: React.FC = () => {
  const workbenchSubView = useAppStore((s) => s.workbenchSubView);
  const setWorkbenchSubView = useAppStore((s) => s.setWorkbenchSubView);
  const presentationMode = useAppStore((s) => s.presentationMode);
  const setPresentationMode = useAppStore((s) => s.setPresentationMode);
  const togglePresentationMode = useAppStore((s) => s.togglePresentationMode);
  const notationVisible = useAppStore((s) => s.notationVisible);
  const setNotationVisible = useAppStore((s) => s.setNotationVisible);
  const spotlightPins = useAppStore((s) => s.spotlightPins);
  const toggleSpotlightPin = useAppStore((s) => s.toggleSpotlightPin);
  const clearSpotlightPins = useAppStore((s) => s.clearSpotlightPins);
  const lastInspectedNode = useAppStore((s) => s.lastInspectedNode);
  const setLastInspectedNode = useAppStore((s) => s.setLastInspectedNode);
  const octaveHighlightPc = useAppStore((s) => s.octaveHighlightPc);
  const setOctaveHighlightPc = useAppStore((s) => s.setOctaveHighlightPc);
  const octaveFinderEnabled = useAppStore((s) => s.octaveFinderEnabled);

  const tuning = useAppStore((s) => s.tuning);
  const fretCount = useAppStore((s) => s.fretCount);
  const leftHanded = useAppStore((s) => s.leftHanded);
  const fretRange = useAppStore((s) => s.fretRange);
  const labelMode = useAppStore((s) => s.labelMode);
  const setLabelMode = useAppStore((s) => s.setLabelMode);
  const accidentalPref = useAppStore((s) => s.accidentalPref);

  const root = useAppStore((s) => s.root);
  const setRoot = useAppStore((s) => s.setRoot);
  const scaleId = useAppStore((s) => s.scaleId);
  const positionSystem = useAppStore((s) => s.positionSystem);
  const positionIndex = useAppStore((s) => s.positionIndex);
  const setPositionIndex = useAppStore((s) => s.setPositionIndex);
  const chainAdjacent = useAppStore((s) => s.chainAdjacent);
  const scalePlayDirection = useAppStore((s) => s.scalePlayDirection);

  const chordQualityId = useAppStore((s) => s.chordQualityId);
  const setChordQualityId = useAppStore((s) => s.setChordQualityId);
  const voicingCategory = useAppStore((s) => s.voicingCategory);
  const voicingIndex = useAppStore((s) => s.voicingIndex);
  const setVoicingIndex = useAppStore((s) => s.setVoicingIndex);
  const chordDisplayMode = useAppStore((s) => s.chordDisplayMode);
  const overlayScale = useAppStore((s) => s.overlayScale);

  const customPins = useAppStore((s) => s.customPins);
  const freePinMode = useAppStore((s) => s.freePinMode);
  const toggleCustomPin = useAppStore((s) => s.toggleCustomPin);

  // M2 Progression state
  const progressionBars = useAppStore((s) => s.progressionBars);
  const activeBarIndex = useAppStore((s) => s.activeBarIndex);
  const setActiveBarIndex = useAppStore((s) => s.setActiveBarIndex);
  const backingPlaying = useAppStore((s) => s.backingPlaying);
  const setBackingPlaying = useAppStore((s) => s.setBackingPlaying);
  const setBackingCursor = useAppStore((s) => s.setBackingCursor);
  const stopBacking = useAppStore((s) => s.stopBacking);
  const backingGroove = useAppStore((s) => s.backingGroove);
  const drumsEnabled = useAppStore((s) => s.drumsEnabled);
  const bassEnabled = useAppStore((s) => s.bassEnabled);
  const chordsEnabled = useAppStore((s) => s.chordsEnabled);
  const drumsVolume = useAppStore((s) => s.drumsVolume);
  const bassVolume = useAppStore((s) => s.bassVolume);
  const chordsVolume = useAppStore((s) => s.chordsVolume);
  const loopRange = useAppStore((s) => s.loopRange);

  const bpm = useAppStore((s) => s.bpm);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const activePlayingNote = useAppStore((s) => s.activePlayingNote);
  const activePlayingIndex = useAppStore((s) => s.activePlayingIndex);
  const setPlaybackState = useAppStore((s) => s.setPlaybackState);
  const stopPlayback = useAppStore((s) => s.stopPlayback);

  const activeScale = useMemo(() => getScaleById(scaleId), [scaleId]);
  const scaleCtx = useMemo(() => buildScaleContext(root, activeScale), [root, activeScale]);

  const activeQuality = useMemo(() => getChordQualityById(chordQualityId), [chordQualityId]);
  const chordSymbol = useMemo(() => formatChordSymbol(root, activeQuality), [root, activeQuality]);
  const chordSpell = useMemo(
    () => spellIntervals(root, activeQuality.intervals, activeQuality.degreeLabels),
    [root, activeQuality],
  );

  const activeBar =
    progressionBars[Math.min(activeBarIndex, Math.max(0, progressionBars.length - 1))] ?? null;

  // Dynamic CAGED / 3NPS position boxes
  const positionBoxes = useMemo(() => {
    if (positionSystem === 'caged') {
      return computeCagedPositions(tuning, fretCount, root, activeScale);
    }
    if (positionSystem === '3nps') {
      return compute3NpsPositions(tuning, fretCount, root, activeScale);
    }
    return [];
  }, [tuning, fretCount, root, activeScale, positionSystem]);

  const activePositionBox = useMemo(() => {
    if (positionSystem === 'full' || positionBoxes.length === 0) return null;
    const safeIdx =
      ((positionIndex % positionBoxes.length) + positionBoxes.length) % positionBoxes.length;
    if (positionSystem === 'caged' && chainAdjacent) {
      return combineAdjacentPositions(positionBoxes, safeIdx);
    }
    return positionBoxes[safeIdx];
  }, [positionSystem, positionBoxes, positionIndex, chainAdjacent]);

  // Dynamic Chord Voicings
  const voicings = useMemo(
    () =>
      generateChordVoicings(tuning, root, activeQuality, {
        category: voicingCategory,
        maxFret: Math.min(16, fretCount),
        limit: 12,
      }),
    [tuning, root, activeQuality, voicingCategory, fretCount],
  );

  const activeVoicing = useMemo(() => {
    if (voicings.length === 0) return null;
    const safeIdx = ((voicingIndex % voicings.length) + voicings.length) % voicings.length;
    return voicings[safeIdx];
  }, [voicings, voicingIndex]);

  // Explorer Chord Finder
  const chordMatches = useMemo(
    () => findChordsFromFrets(tuning, customPins, accidentalPref),
    [tuning, customPins, accidentalPref],
  );

  // Compute active FretNodes, focusRange, activeVoicing, dualLayerMode & spellingMap
  const boardView = useMemo(() => {
    if (workbenchSubView === 'progression' && activeBar) {
      const barQuality = getChordQualityById(activeBar.qualityId);
      const barSoloScale = getScaleById(activeBar.recommendedScaleId);
      const barVoicing =
        generateChordVoicings(tuning, activeBar.root, barQuality, { limit: 1 })[0] ?? null;
      const barScaleCtx = buildScaleContext(activeBar.recommendedScaleRoot, barSoloScale);
      const nodes = computeChordScaleOverlay(
        tuning,
        fretCount,
        activeBar.root,
        barQuality,
        activeBar.recommendedScaleRoot,
        barSoloScale,
        barVoicing,
      );
      return {
        nodes,
        focusRange: fretRange,
        voicing: barVoicing,
        dualLayer: true,
        spellingMap: barScaleCtx.spellingMap,
      };
    }

    if (workbenchSubView === 'circle') {
      const keyScale = getScaleById(scaleId === 'aeolian' ? 'aeolian' : 'ionian');
      const keyCtx = buildScaleContext(root, keyScale);
      return {
        nodes: computeScaleFretNodes(tuning, fretCount, root, keyScale),
        focusRange: fretRange,
        voicing: null,
        dualLayer: false,
        spellingMap: keyCtx.spellingMap,
      };
    }

    if (workbenchSubView === 'explorer') {
      const topMatch = chordMatches[0];
      const refRootPc = topMatch
        ? topMatch.root.pitchClass
        : customPins.length > 0
          ? normalizePitchClass(
              tuning.openStringMidi[customPins[0].stringIndex] + customPins[0].fret,
            )
          : root;

      const pinNodes: FretNode[] = customPins.map((p) => {
        const midi = tuning.openStringMidi[p.stringIndex] + p.fret;
        const pc = normalizePitchClass(midi);
        const semi = intervalBetween(refRootPc, pc);
        const info = getIntervalInfo(semi);
        return {
          stringIndex: p.stringIndex,
          fret: p.fret,
          note: createNote(midi, undefined, accidentalPref),
          semitonesFromRoot: semi,
          intervalLabel: info.label,
          degreeLabel: semi === 0 ? '1' : info.label,
          role: semi === 0 ? 'root' : info.defaultRole,
          isChordTone: true,
        };
      });
      return {
        nodes: pinNodes,
        focusRange: fretRange,
        voicing: null,
        dualLayer: false,
        spellingMap: undefined,
      };
    }

    if (workbenchSubView === 'chords') {
      const voicingForDisplay = chordDisplayMode === 'voicing' ? activeVoicing : null;
      let nodes: FretNode[];
      if (overlayScale) {
        nodes = computeChordScaleOverlay(
          tuning,
          fretCount,
          root,
          activeQuality,
          root,
          activeScale,
          voicingForDisplay,
        );
      } else if (chordDisplayMode === 'voicing' && activeVoicing) {
        const allArp = computeArpeggioNodes(
          tuning,
          fretCount,
          root,
          activeQuality,
          undefined,
          activeVoicing,
        );
        nodes = allArp.filter((n) => n.isVoicingNote);
      } else {
        nodes = computeArpeggioNodes(
          tuning,
          fretCount,
          root,
          activeQuality,
          undefined,
          voicingForDisplay,
        );
      }

      const vFrets =
        voicingForDisplay?.frets.filter((f): f is number => f !== null && f > 0) ?? [];
      const focus: [number, number] =
        chordDisplayMode === 'voicing' && vFrets.length > 0 && !overlayScale
          ? [Math.max(0, Math.min(...vFrets) - 1), Math.min(fretCount, Math.max(...vFrets) + 1)]
          : fretRange;

      return {
        nodes,
        focusRange: focus,
        voicing: voicingForDisplay,
        dualLayer: overlayScale,
        spellingMap: scaleCtx.spellingMap,
      };
    }

    // Scales view
    const nodes =
      activePositionBox && positionSystem !== 'full'
        ? activePositionBox.nodes
        : computeScaleFretNodes(tuning, fretCount, root, activeScale);
    const focus: [number, number] =
      activePositionBox && positionSystem !== 'full'
        ? [activePositionBox.startFret, activePositionBox.endFret]
        : fretRange;

    return {
      nodes,
      focusRange: focus,
      voicing: null,
      dualLayer: false,
      spellingMap: scaleCtx.spellingMap,
    };
  }, [
    workbenchSubView,
    activeBar,
    tuning,
    fretCount,
    fretRange,
    scaleId,
    root,
    chordMatches,
    customPins,
    accidentalPref,
    chordDisplayMode,
    activeVoicing,
    overlayScale,
    activeQuality,
    activeScale,
    scaleCtx,
    activePositionBox,
    positionSystem,
  ]);

  // Synchronized Notation Entries (TAB + Treble 8vb Staff)
  const notationData = useMemo((): {
    entries: NotationEntry[];
    subtitle: string;
    activeIdx: number;
  } => {
    if (workbenchSubView === 'progression') {
      const entries: NotationEntry[] = progressionBars.map((bar) => {
        const q = getChordQualityById(bar.qualityId);
        const v = generateChordVoicings(tuning, bar.root, q, { limit: 1 })[0] ?? null;
        if (!v) return { nodes: [], technique: bar.romanNumeral };
        const vNodes = computeArpeggioNodes(tuning, fretCount, bar.root, q, undefined, v)
          .filter((n) => n.isVoicingNote)
          .sort((a, b) => a.stringIndex - b.stringIndex);
        return { nodes: vNodes, technique: bar.romanNumeral };
      });
      return {
        entries,
        subtitle: `和声进行实时同步谱面（共 ${progressionBars.length} 小节，当前游标：第 ${
          activeBarIndex + 1
        } 小节 ${activeBar ? formatUnicodeAccidental(activeBar.chordSymbol) : ''}）`,
        activeIdx: activeBarIndex,
      };
    }

    if (workbenchSubView === 'explorer') {
      if (boardView.nodes.length === 0) {
        return { entries: [], subtitle: '自由点按模式 · 尚未选择音符', activeIdx: activePlayingIndex };
      }
      const sorted = [...boardView.nodes].sort((a, b) => a.stringIndex - b.stringIndex);
      return {
        entries: [{ nodes: sorted }, ...sorted.map((n) => ({ nodes: [n] }))],
        subtitle: chordMatches[0]
          ? `已识别：${formatUnicodeAccidental(chordMatches[0].symbol)}（第1列为和弦竖排，随后为分解单音）`
          : `自由标注 ${sorted.length} 音（第1列竖排和声 + 逐音分解）`,
        activeIdx: activePlayingIndex,
      };
    }

    if (workbenchSubView === 'chords') {
      if (chordDisplayMode === 'voicing' && activeVoicing) {
        const vNodes = computeArpeggioNodes(
          tuning,
          fretCount,
          root,
          activeQuality,
          undefined,
          activeVoicing,
        )
          .filter((n) => n.isVoicingNote)
          .sort((a, b) => a.stringIndex - b.stringIndex);
        return {
          entries: [{ nodes: vNodes }, ...vNodes.map((n) => ({ nodes: [n] }))],
          subtitle: `${formatUnicodeAccidental(chordSymbol)} 指型 (${activeVoicing.frets
            .map((f) => (f === null ? 'x' : f))
            .join('-')}) · 扫弦 + 分解琶音`,
          activeIdx: activePlayingIndex,
        };
      }
      const arpSeq = computeArpeggioNodes(tuning, fretCount, root, activeQuality, fretRange)
        .sort((a, b) => a.note.midi - b.note.midi || a.stringIndex - b.stringIndex)
        .filter((n, idx, arr) => idx === 0 || n.note.midi > arr[idx - 1].note.midi)
        .slice(0, 14);
      return {
        entries: arpSeq.map((n) => ({ nodes: [n] })),
        subtitle: `${formatUnicodeAccidental(chordSymbol)} 把位琶音序列 (${arpSeq.length} 音)`,
        activeIdx: activePlayingIndex,
      };
    }

    // Scales & Circle views
    const sourceNodes =
      activePositionBox && positionSystem !== 'full' && workbenchSubView === 'scales'
        ? activePositionBox.nodes
        : boardView.nodes.filter(
            (n) => n.fret >= Math.max(0, fretRange[0]) && n.fret <= Math.min(12, fretRange[1]),
          );

    const dedupAsc: FretNode[] = [];
    const seenMidi = new Set<number>();
    const ordered = [...sourceNodes].sort(
      (a, b) => a.note.midi - b.note.midi || a.stringIndex - b.stringIndex,
    );
    for (const n of ordered) {
      if (!seenMidi.has(n.note.midi)) {
        seenMidi.add(n.note.midi);
        dedupAsc.push(n);
      }
    }
    const sliced = dedupAsc.slice(0, 18);
    const displayScale =
      workbenchSubView === 'circle'
        ? getScaleById(scaleId === 'aeolian' ? 'aeolian' : 'ionian')
        : activeScale;
    const displayRoot =
      workbenchSubView === 'circle'
        ? buildScaleContext(root, displayScale).rootSpelling.display
        : scaleCtx.rootSpelling.display;
    return {
      entries: sliced.map((n) => ({ nodes: [n] })),
      subtitle: `${formatUnicodeAccidental(displayRoot)} ${displayScale.nameZh} · ${
        activePositionBox && workbenchSubView === 'scales' ? activePositionBox.labelZh : '音阶上行序列'
      }`,
      activeIdx: activePlayingIndex,
    };
  }, [
    workbenchSubView,
    progressionBars,
    tuning,
    fretCount,
    activeBarIndex,
    activeBar,
    boardView.nodes,
    activePlayingIndex,
    chordMatches,
    chordDisplayMode,
    activeVoicing,
    root,
    activeQuality,
    chordSymbol,
    fretRange,
    activePositionBox,
    positionSystem,
    scaleCtx.rootSpelling.display,
    activeScale.nameZh,
  ]);

  // Playback Handlers
  const getPlayableChordNotes = useCallback((): PlayableFretNote[] => {
    if (workbenchSubView === 'explorer') {
      return boardView.nodes
        .map((n) => ({ midi: n.note.midi, stringIndex: n.stringIndex, fret: n.fret }))
        .sort((a, b) => a.stringIndex - b.stringIndex);
    }
    if (activeVoicing) {
      const list: PlayableFretNote[] = [];
      activeVoicing.frets.forEach((f, s) => {
        if (f !== null) {
          list.push({ midi: tuning.openStringMidi[s] + f, stringIndex: s, fret: f });
        }
      });
      return list;
    }
    return notationData.entries.flatMap((e) =>
      e.nodes.map((n) => ({ midi: n.note.midi, stringIndex: n.stringIndex, fret: n.fret })),
    );
  }, [workbenchSubView, boardView.nodes, activeVoicing, tuning.openStringMidi, notationData.entries]);

  const handleStrum = useCallback(
    (direction: 'down' | 'up') => {
      const notes = getPlayableChordNotes();
      if (notes.length === 0) return;
      setPlaybackState(true, notes[0], 0);
      void guitarSynth.strumNotes(
        notes,
        direction,
        (note) => {
          setPlaybackState(Boolean(note), note, note ? 0 : -1);
        },
        () => setPlaybackState(false, null, -1),
      );
    },
    [getPlayableChordNotes, setPlaybackState],
  );

  const handleArpeggioPlay = useCallback(() => {
    const hasLeadingChordStack =
      (workbenchSubView === 'chords' && chordDisplayMode === 'voicing' && activeVoicing) ||
      workbenchSubView === 'explorer';
    const seqEntries = hasLeadingChordStack ? notationData.entries.slice(1) : notationData.entries;
    const offset = hasLeadingChordStack ? 1 : 0;
    const notes: PlayableFretNote[] = seqEntries
      .map((e) => e.nodes[0])
      .filter((n): n is FretNode => Boolean(n))
      .map((n) => ({ midi: n.note.midi, stringIndex: n.stringIndex, fret: n.fret }));
    if (notes.length === 0) return;
    setPlaybackState(true, notes[0], offset);
    void guitarSynth.playSequence(
      notes,
      bpm,
      (note, idx) => setPlaybackState(Boolean(note), note, note ? idx + offset : -1),
      () => setPlaybackState(false, null, -1),
    );
  }, [
    workbenchSubView,
    chordDisplayMode,
    activeVoicing,
    notationData.entries,
    bpm,
    setPlaybackState,
  ]);

  const handleScalePlay = useCallback(() => {
    const asc = notationData.entries
      .map((e, idx) => ({ note: e.nodes[0], entryIdx: idx }))
      .filter((x): x is { note: FretNode; entryIdx: number } => Boolean(x.note));
    if (asc.length === 0) return;

    let plan = asc;
    if (scalePlayDirection === 'desc') {
      plan = [...asc].reverse();
    } else if (scalePlayDirection === 'up-down') {
      plan = [...asc, ...[...asc].slice(0, -1).reverse()];
    }

    const playable: PlayableFretNote[] = plan.map((p) => ({
      midi: p.note.note.midi,
      stringIndex: p.note.stringIndex,
      fret: p.note.fret,
    }));

    setPlaybackState(true, playable[0], plan[0].entryIdx);
    void guitarSynth.playSequence(
      playable,
      bpm,
      (note, idx) => {
        const entryIdx = note && plan[idx] ? plan[idx].entryIdx : -1;
        setPlaybackState(Boolean(note), note, entryIdx);
      },
      () => setPlaybackState(false, null, -1),
    );
  }, [notationData.entries, scalePlayDirection, bpm, setPlaybackState]);

  const handlePrimaryPlay = useCallback(() => {
    if (workbenchSubView === 'progression') {
      if (backingPlaying) {
        stopBacking();
      } else {
        setBackingPlaying(true);
        void backingEngine.start(
          progressionBars,
          tuning,
          {
            bpm,
            groove: backingGroove,
            drumsEnabled,
            bassEnabled,
            chordsEnabled,
            drumsVolume,
            bassVolume,
            chordsVolume,
            loopRange,
          },
          ({ barIndex, beatInBar }) => setBackingCursor(barIndex, beatInBar),
        );
      }
      return;
    }

    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (workbenchSubView === 'chords') {
      if (chordDisplayMode === 'voicing' && activeVoicing) handleStrum('down');
      else handleArpeggioPlay();
      return;
    }
    if (workbenchSubView === 'explorer') {
      handleStrum('down');
      return;
    }
    handleScalePlay();
  }, [
    workbenchSubView,
    backingPlaying,
    stopBacking,
    setBackingPlaying,
    progressionBars,
    tuning,
    bpm,
    backingGroove,
    drumsEnabled,
    bassEnabled,
    chordsEnabled,
    drumsVolume,
    bassVolume,
    chordsVolume,
    loopRange,
    setBackingCursor,
    isPlaying,
    stopPlayback,
    chordDisplayMode,
    activeVoicing,
    handleStrum,
    handleArpeggioPlay,
    handleScalePlay,
  ]);

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      if (workbenchSubView === 'progression' && progressionBars.length > 0) {
        setActiveBarIndex(
          (activeBarIndex + delta + progressionBars.length) % progressionBars.length,
        );
      } else if (workbenchSubView === 'chords' && voicings.length > 0) {
        setVoicingIndex((voicingIndex + delta + voicings.length) % voicings.length);
      } else if (positionSystem !== 'full' && positionBoxes.length > 0) {
        setPositionIndex((positionIndex + delta + positionBoxes.length) % positionBoxes.length);
      }
    },
    [
      workbenchSubView,
      progressionBars.length,
      activeBarIndex,
      setActiveBarIndex,
      voicings.length,
      voicingIndex,
      setVoicingIndex,
      positionSystem,
      positionBoxes.length,
      positionIndex,
      setPositionIndex,
    ],
  );

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePresentationMode();
      } else if (e.key === 'Escape' && presentationMode) {
        e.preventDefault();
        if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
        setPresentationMode(false);
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        handlePrimaryPlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === '1') {
        setLabelMode('note');
      } else if (e.key === '2') {
        setLabelMode('interval');
      } else if (e.key === '3') {
        setLabelMode('degree');
      } else if ((e.key === 'c' || e.key === 'C') && presentationMode) {
        clearSpotlightPins();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    presentationMode,
    togglePresentationMode,
    setPresentationMode,
    handlePrimaryPlay,
    handleStep,
    setLabelMode,
    clearSpotlightPins,
  ]);

  const handleFretboardClick = useCallback(
    (node: FretNode, e: React.MouseEvent | React.PointerEvent) => {
      setLastInspectedNode(node);
      void guitarSynth.playNote(node.note.midi);

      if (presentationMode || e.shiftKey) {
        toggleSpotlightPin({ stringIndex: node.stringIndex, fret: node.fret });
        return;
      }

      if (workbenchSubView === 'explorer' && freePinMode) {
        toggleCustomPin({ stringIndex: node.stringIndex, fret: node.fret });
      }
    },
    [
      setLastInspectedNode,
      presentationMode,
      toggleSpotlightPin,
      workbenchSubView,
      freePinMode,
      toggleCustomPin,
    ],
  );

  const handleFretboardHover = useCallback(
    (node: FretNode | null) => {
      if (!octaveFinderEnabled) return;
      setOctaveHighlightPc(node ? node.note.spelling.pitchClass : null);
    },
    [octaveFinderEnabled, setOctaveHighlightPc],
  );

  const handleNotationEntryClick = useCallback(
    (entry: NotationEntry, idx: number) => {
      if (workbenchSubView === 'progression') {
        setActiveBarIndex(idx);
      }
      if (entry.nodes.length === 1) {
        const n = entry.nodes[0];
        void guitarSynth.playNote(n.note.midi);
        setLastInspectedNode(n);
      } else if (entry.nodes.length > 1) {
        void guitarSynth.strumNotes(
          entry.nodes.map((n) => ({
            midi: n.note.midi,
            stringIndex: n.stringIndex,
            fret: n.fret,
          })),
          'down',
        );
      }
    },
    [workbenchSubView, setActiveBarIndex, setLastInspectedNode],
  );

  const subViews: Array<{
    id: WorkbenchSubView;
    labelZh: string;
    icon: React.ReactNode;
  }> = [
    { id: 'explorer', labelZh: '探索指板与反查', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'scales', labelZh: '音阶与调式', icon: <Music2 className="w-3.5 h-3.5" /> },
    { id: 'chords', labelZh: '和弦与琶音', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'progression', labelZh: '和声进行与伴奏', icon: <Repeat className="w-3.5 h-3.5" /> },
    { id: 'circle', labelZh: '五度圈', icon: <CircleDot className="w-3.5 h-3.5" /> },
  ];

  // Presentation Mode Metadata
  const presentationMeta = useMemo(() => {
    if (workbenchSubView === 'progression' && activeBar) {
      const barScale = getScaleById(activeBar.recommendedScaleId);
      const barCtx = buildScaleContext(activeBar.recommendedScaleRoot, barScale);
      return {
        titleZh: `第 ${activeBarIndex + 1} 小节：${activeBar.chordSymbol} (${activeBar.romanNumeral})`,
        titleEn: `Recommended Solo: ${barScale.nameEn}`,
        formulaText: barScale.formulaText,
        subtitle: `和声进行实时 Solo 选音 · ${progressionBars.length} 小节循环`,
        noteChips: barCtx.notes.map((sn) => ({
          label: sn.spelling.display,
          interval: sn.intervalLabel,
          isChar: sn.isCharacteristic,
          color: ROLE_STYLES[sn.role].fill,
        })),
      };
    }

    if (workbenchSubView === 'chords') {
      return {
        titleZh: `${chordSymbol} · ${activeQuality.nameZh}`,
        titleEn: activeQuality.nameEn,
        formulaText: activeQuality.formulaText,
        subtitle: overlayScale
          ? `双层叠加：${scaleCtx.rootSpelling.display} ${activeScale.nameZh}`
          : activeVoicing
            ? `指型 ${activeVoicing.frets.map((f) => (f === null ? 'x' : f)).join('-')}`
            : '全指板琶音',
        noteChips: chordSpell.spellings.map((sp, i) => ({
          label: sp.display,
          interval: i === 0 ? 'R' : activeQuality.degreeLabels[i],
          color:
            ROLE_STYLES[i === 0 ? 'root' : i === 1 ? 'third' : i === 2 ? 'fifth' : 'seventh'].fill,
        })),
      };
    }

    if (workbenchSubView === 'explorer') {
      const top = chordMatches[0];
      return {
        titleZh: top ? `和弦反查：${top.symbol} (${top.qualityNameZh})` : '自由指板探索',
        titleEn: top ? top.qualityNameEn : 'Fretboard Explorer',
        formulaText: `${customPins.length} 个已标注音符`,
        subtitle: top?.isInversion ? '斜杠转位和弦' : '实时点击指板发声与标注',
        noteChips: boardView.nodes.map((n) => ({
          label: n.note.spelling.display,
          interval: n.intervalLabel ?? '',
          color: ROLE_STYLES[n.role ?? 'scale'].fill,
        })),
      };
    }

    return {
      titleZh: `${scaleCtx.rootSpelling.display} ${activeScale.nameZh}`,
      titleEn: activeScale.nameEn,
      formulaText: activeScale.formulaText,
      subtitle: activePositionBox ? activePositionBox.labelZh : '全指板展开',
      noteChips: scaleCtx.notes.map((sn) => ({
        label: sn.spelling.display,
        interval: sn.intervalLabel,
        isChar: sn.isCharacteristic,
        color: ROLE_STYLES[sn.role].fill,
      })),
    };
  }, [
    workbenchSubView,
    activeBar,
    activeBarIndex,
    progressionBars.length,
    chordSymbol,
    activeQuality,
    overlayScale,
    scaleCtx,
    activeScale,
    activeVoicing,
    chordSpell.spellings,
    chordMatches,
    customPins.length,
    boardView.nodes,
    activePositionBox,
  ]);

  const playButtonLabel =
    workbenchSubView === 'progression'
      ? backingPlaying
        ? '停止伴奏'
        : '播放伴奏循环'
      : workbenchSubView === 'chords'
        ? chordDisplayMode === 'voicing'
          ? '扫弦试听'
          : '播放琶音'
        : workbenchSubView === 'explorer'
          ? '试听标注和弦'
          : '试听音阶';

  return (
    <main className="max-w-[1520px] mx-auto px-3 sm:px-5 py-4 space-y-3.5">
      {/* Sub-view Seamless Switcher Bar (All 5 Real Sub-Views Live in M2!) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {subViews.map((sv) => {
            const active = workbenchSubView === sv.id;
            return (
              <button
                key={sv.id}
                type="button"
                onClick={() => setWorkbenchSubView(sv.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-sky-100 border-sky-400/45 shadow-sm'
                    : 'bg-[#131A26] text-slate-400 border-slate-700/40 hover:text-slate-100 hover:border-slate-600'
                }`}
              >
                {sv.icon}
                <span>{sv.labelZh}</span>
              </button>
            );
          })}
        </div>

        {/* Live Pitch Inspector Pill */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 bg-[#131A26] px-3 py-1.5 rounded-xl border border-slate-700/40">
          {lastInspectedNode ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-slate-200 font-bold">
                {formatUnicodeAccidental(lastInspectedNode.note.spelling.display)}
                {lastInspectedNode.note.octave}
              </span>
              <span className="font-mono text-sky-300">{lastInspectedNode.note.frequencyHz} Hz</span>
              <span>·</span>
              <span>
                {6 - lastInspectedNode.stringIndex}弦 {lastInspectedNode.fret}品
              </span>
              {lastInspectedNode.intervalLabel && (
                <>
                  <span>·</span>
                  <span className="text-amber-300 font-mono">
                    音程 {lastInspectedNode.intervalLabel}
                  </span>
                </>
              )}
            </>
          ) : (
            <span>点击指板任意弦品实时发声并查看音高频率（Hz）与音程详情</span>
          )}
        </div>
      </div>

      {/* Persistent Shared Guitar Hardware & Display Toolbar */}
      <GuitarToolbar />

      {/* Persistent Core Interactive SVG Fretboard Stage */}
      <section className="rounded-2xl border border-slate-700/45 bg-[#131A26] p-3 sm:p-4 shadow-xl space-y-2.5">
        <FretboardSVG
          tuning={tuning}
          fretCount={fretCount}
          leftHanded={leftHanded}
          labelMode={labelMode}
          accidentalPref={accidentalPref}
          nodes={boardView.nodes}
          spellingMap={boardView.spellingMap}
          focusRange={boardView.focusRange}
          activeVoicing={boardView.voicing}
          dualLayerMode={boardView.dualLayer}
          activePlayingNote={activePlayingNote}
          spotlightPins={spotlightPins}
          octaveHighlightPc={octaveHighlightPc}
          onNoteClick={handleFretboardClick}
          onNoteHover={handleFretboardHover}
        />

        {/* Semantic Interval Color Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {LEGEND_ITEMS.map((item) => (
              <span key={item.role} className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2.5 h-2.5 inline-block ${
                    item.role === 'root' ? 'rounded-[3px]' : 'rounded-full'
                  }`}
                  style={{ backgroundColor: ROLE_STYLES[item.role].fill }}
                />
                <span className="text-slate-300 font-medium">{ROLE_STYLES[item.role].labelZh}</span>
                <span className="text-slate-500 font-mono">{item.desc}</span>
              </span>
            ))}
          </div>
          <span className="text-slate-500 hidden sm:inline">
            快捷键：Space 播放 · ←/→ 切换把位/指型/小节 · 1/2/3 切换标签 · P 大屏演示
          </span>
        </div>
      </section>

      {/* Persistent Audio & DSP Effects Strip */}
      <AudioControlBar
        playLabel={playButtonLabel}
        onPrimaryPlay={handlePrimaryPlay}
        showChordActions={workbenchSubView === 'chords' || workbenchSubView === 'explorer'}
        onStrumDown={() => handleStrum('down')}
        onStrumUp={() => handleStrum('up')}
        onArpeggioPlay={handleArpeggioPlay}
      />

      {/* Active Sub-View Panel */}
      {workbenchSubView === 'scales' && (
        <ScalesPanel
          rootDisplay={scaleCtx.rootSpelling.display}
          scaleNotes={scaleCtx.notes}
          positionBoxes={positionBoxes}
          activePositionBox={activePositionBox}
          onJumpToChord={(qualityId) => {
            setChordQualityId(qualityId);
            setWorkbenchSubView('chords');
          }}
        />
      )}

      {workbenchSubView === 'chords' && (
        <ChordsPanel
          chordSymbol={chordSymbol}
          voicings={voicings}
          activeVoicing={activeVoicing}
        />
      )}

      {workbenchSubView === 'explorer' && (
        <ExplorerPanel
          tuning={tuning}
          chordMatches={chordMatches}
          onInspectMatchInChords={(matchRoot: PitchClass, qualityId: string) => {
            setRoot(matchRoot);
            setChordQualityId(qualityId);
            setWorkbenchSubView('chords');
          }}
        />
      )}

      {workbenchSubView === 'progression' && <ProgressionPanel />}
      {workbenchSubView === 'circle' && <CircleOfFifthsPanel />}

      {/* Persistent Synchronized TAB & Staff Notation Panel */}
      <NotationPanel
        tuning={tuning}
        entries={notationData.entries}
        activeIndex={notationData.activeIdx}
        visible={notationVisible}
        accidentalPref={accidentalPref}
        subtitle={notationData.subtitle}
        onToggleVisible={() => setNotationVisible(!notationVisible)}
        onEntryClick={handleNotationEntryClick}
      />

      {/* One-Click Big-Screen Teaching Presentation Mode */}
      {presentationMode && (
        <PresentationMode
          titleZh={presentationMeta.titleZh}
          titleEn={presentationMeta.titleEn}
          formulaText={presentationMeta.formulaText}
          subtitle={presentationMeta.subtitle}
          noteChips={presentationMeta.noteChips}
          tuning={tuning}
          nodes={boardView.nodes}
          spellingMap={boardView.spellingMap}
          focusRange={boardView.focusRange}
          activeVoicing={boardView.voicing}
          dualLayerMode={boardView.dualLayer}
          onPlayToggle={handlePrimaryPlay}
          onStepPrev={() => handleStep(-1)}
          onStepNext={() => handleStep(1)}
          onNoteClick={handleFretboardClick}
        />
      )}
    </main>
  );
};
