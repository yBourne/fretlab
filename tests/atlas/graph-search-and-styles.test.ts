import { describe, expect, it } from 'vitest';
import {
  computeAtlasLayout,
  traverseAtlasRelationships,
  validateAtlasGraph,
} from '../../src/core/atlas/graphEngine';
import { buildGlobalSearchIndex, searchGlobalKnowledge } from '../../src/core/atlas/searchIndex';
import { ATLAS_EDGES, ATLAS_NODES } from '../../src/data/atlasGraph';
import { PROGRESSION_TEMPLATES } from '../../src/data/progressionTemplates';
import { CHORD_SCALE_MATRIX } from '../../src/data/quickReference';
import { STYLE_LICKS } from '../../src/data/styleLicks';
import { STYLE_PROFILES } from '../../src/data/styleProfiles';
import { CHORD_QUALITIES, PRESET_TUNINGS, SCALES } from '../../src/theory';

describe('Theory Atlas Graph Integrity, Global Search & Style Lab Data', () => {
  it('passes strict DAG validation with zero missing endpoints, overlaps, or cycles', () => {
    const validation = validateAtlasGraph(ATLAS_NODES, ATLAS_EDGES);
    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);

    const layout = computeAtlasLayout(ATLAS_NODES);
    expect(layout.positioned.length).toBe(ATLAS_NODES.length);
    // Ensure zero bounding box collisions between any pair of nodes
    for (let i = 0; i < layout.positioned.length; i++) {
      for (let j = i + 1; j < layout.positioned.length; j++) {
        const a = layout.positioned[i];
        const b = layout.positioned[j];
        const overlapX = a.x < b.x + b.width && a.x + a.width > b.x;
        const overlapY = a.y < b.y + b.height && a.y + a.height > b.y;
        expect(overlapX && overlapY).toBe(false);
      }
    }
  });

  it('traverses upstream prerequisites and downstream applications via BFS', () => {
    const tr = traverseAtlasRelationships('harmony-diatonic', ATLAS_EDGES);
    expect(tr.upstreamIds.has('scale-diatonic-modes')).toBe(true);
    expect(tr.upstreamIds.has('intervals-core')).toBe(true);
    expect(tr.downstreamIds.has('harmony-progression')).toBe(true);
    expect(tr.highlightedEdgeKeys.size).toBeGreaterThan(4);
  });

  it('verifies 100% cross-module deep-link and reference integrity across Atlas, Matrix, Styles & Licks', () => {
    const scaleIds = new Set(SCALES.map((s) => s.id));
    const chordIds = new Set(CHORD_QUALITIES.map((q) => q.id));
    const tuningIds = new Set(PRESET_TUNINGS.map((t) => t.id));
    const templateIds = new Set(PROGRESSION_TEMPLATES.map((t) => t.id));
    const atlasNodeIds = new Set(ATLAS_NODES.map((n) => n.id));
    const styleIds = new Set(STYLE_PROFILES.map((s) => s.id));
    const lickIds = new Set(STYLE_LICKS.map((l) => l.id));

    // Atlas nodes deep links & mini fretboard presets
    for (const node of ATLAS_NODES) {
      expect(tuningIds.has(node.miniFretboardPreset.tuningId)).toBe(true);
      if (node.miniFretboardPreset.scaleId) {
        expect(scaleIds.has(node.miniFretboardPreset.scaleId)).toBe(true);
      }
      if (node.miniFretboardPreset.chordQualityId) {
        expect(chordIds.has(node.miniFretboardPreset.chordQualityId)).toBe(true);
      }
      const dl = node.workbenchLink;
      if (dl.tuningId) expect(tuningIds.has(dl.tuningId)).toBe(true);
      if (dl.scaleId) expect(scaleIds.has(dl.scaleId)).toBe(true);
      if (dl.chordQualityId) expect(chordIds.has(dl.chordQualityId)).toBe(true);
      if (dl.progressionTemplateId) expect(templateIds.has(dl.progressionTemplateId)).toBe(true);
      if (dl.space === 'atlas' && dl.atlasTab === 'styles' && dl.focusItemId) {
        expect(styleIds.has(dl.focusItemId as (typeof STYLE_PROFILES)[number]['id'])).toBe(true);
      }
    }

    // Chord-Scale Quick Reference Matrix
    for (const row of CHORD_SCALE_MATRIX) {
      expect(chordIds.has(row.chordQualityId)).toBe(true);
      for (const sid of [...row.primaryScaleIds, ...row.advancedScaleIds]) {
        expect(scaleIds.has(sid)).toBe(true);
      }
    }

    // All 6 Electric Guitar Style Profiles
    expect(STYLE_PROFILES.length).toBe(6);
    for (const st of STYLE_PROFILES) {
      expect(st.lickIds.length).toBeGreaterThanOrEqual(2);
      for (const tid of st.recommendedTuningIds) expect(tuningIds.has(tid)).toBe(true);
      for (const sid of st.coreScaleIds) expect(scaleIds.has(sid)).toBe(true);
      for (const lid of st.lickIds) expect(lickIds.has(lid)).toBe(true);
      for (const nid of st.relatedAtlasNodeIds) expect(atlasNodeIds.has(nid)).toBe(true);
      for (const prog of st.typicalProgressions) expect(templateIds.has(prog.templateId)).toBe(true);
    }

    // All 12 Style Licks event coordinate validity
    expect(STYLE_LICKS.length).toBeGreaterThanOrEqual(12);
    for (const lick of STYLE_LICKS) {
      expect(tuningIds.has(lick.tuningId)).toBe(true);
      expect(scaleIds.has(lick.scaleId)).toBe(true);
      expect(lick.events.length).toBeGreaterThanOrEqual(6);
      let prevBeat = -1;
      for (const ev of lick.events) {
        expect(ev.beatOffset).toBeGreaterThanOrEqual(prevBeat);
        expect(ev.durationBeats).toBeGreaterThan(0);
        expect(ev.notes.length).toBeGreaterThan(0);
        for (const n of ev.notes) {
          expect(n.stringIndex).toBeGreaterThanOrEqual(0);
          expect(n.stringIndex).toBeLessThanOrEqual(5);
          expect(n.fret).toBeGreaterThanOrEqual(0);
          expect(n.fret).toBeLessThanOrEqual(24);
        }
        prevBeat = ev.beatOffset;
      }
    }
  });

  it('indexes all knowledge entries and resolves Chinese, English, and symbol queries accurately', () => {
    const idx = buildGlobalSearchIndex();
    expect(idx.length).toBeGreaterThan(80);

    const dorianHits = searchGlobalKnowledge('Dorian');
    expect(dorianHits.some((e) => e.kind === 'scale' && e.targetId === 'dorian')).toBe(true);

    const zhCircle = searchGlobalKnowledge('五度圈');
    expect(zhCircle.some((e) => e.kind === 'atlas-node' && e.targetId === 'harmony-circle')).toBe(
      true,
    );

    const chordSymbol = searchGlobalKnowledge('m7b5');
    expect(chordSymbol.some((e) => e.kind === 'chord' && e.targetId === 'm7b5')).toBe(true);

    const metalStyle = searchGlobalKnowledge('重金属');
    expect(metalStyle.some((e) => e.kind === 'style' && e.targetId === 'metal')).toBe(true);
  });
});
