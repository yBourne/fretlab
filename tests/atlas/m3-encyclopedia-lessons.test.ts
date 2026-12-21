import { describe, expect, it } from 'vitest';
import { searchGlobalKnowledge } from '../../src/core/atlas/searchIndex';
import {
  computeLearningMastery,
  createEmptyLearningProgress,
  deserializeLearningProgress,
  serializeLearningProgress,
} from '../../src/core/storage/learningProgress';
import { THEORY_TOPICS, getTopicsBySection } from '../../src/data/advancedTopics';
import { ATLAS_NODES } from '../../src/data/atlasGraph';
import { LESSONS, LESSON_LEVELS, getLessonsByLevel } from '../../src/data/lessons';
import { PROGRESSION_TEMPLATES } from '../../src/data/progressionTemplates';
import { CHORD_QUALITIES, PRESET_TUNINGS, SCALES } from '../../src/theory';

describe('M3 Module G Encyclopedia, L1-L4 Lessons, 3-Way Deep Links & Progress Persistence', () => {
  const scaleIds = new Set(SCALES.map((s) => s.id));
  const chordIds = new Set(CHORD_QUALITIES.map((q) => q.id));
  const tuningIds = new Set(PRESET_TUNINGS.map((t) => t.id));
  const templateIds = new Set(PROGRESSION_TEMPLATES.map((t) => t.id));
  const atlasIds = new Set(ATLAS_NODES.map((n) => n.id));
  const lessonIds = new Set(LESSONS.map((l) => l.id));
  const topicIds = new Set(THEORY_TOPICS.map((t) => t.id));

  it('delivers all 11 Module G topics (7 advanced theory + 4 arrangement) with valid A/B bars and links', () => {
    expect(getTopicsBySection('advanced-theory').length).toBe(7);
    expect(getTopicsBySection('arrangement').length).toBe(4);
    expect(THEORY_TOPICS.length).toBe(11);

    for (const topic of THEORY_TOPICS) {
      expect(topic.keyTakeawaysZh.length).toBeGreaterThanOrEqual(3);
      expect(topic.explanationBlocks.length).toBeGreaterThanOrEqual(2);
      expect(topic.comparison.variantA.bars.length).toBe(4);
      expect(topic.comparison.variantB.bars.length).toBe(4);

      for (const bar of [...topic.comparison.variantA.bars, ...topic.comparison.variantB.bars]) {
        expect(bar.root).toBeGreaterThanOrEqual(0);
        expect(bar.root).toBeLessThanOrEqual(11);
        expect(chordIds.has(bar.qualityId)).toBe(true);
      }

      for (const nid of topic.relatedAtlasNodeIds) expect(atlasIds.has(nid)).toBe(true);
      for (const lid of topic.relatedLessonIds) expect(lessonIds.has(lid)).toBe(true);

      const wl = topic.workbenchLink;
      if (wl.scaleId) expect(scaleIds.has(wl.scaleId)).toBe(true);
      if (wl.chordQualityId) expect(chordIds.has(wl.chordQualityId)).toBe(true);
      if (wl.progressionTemplateId) expect(templateIds.has(wl.progressionTemplateId)).toBe(true);
      if (wl.customBars) {
        for (const cb of wl.customBars) expect(chordIds.has(cb.qualityId)).toBe(true);
      }
    }
  });

  it('delivers all 16 L1-L4 structured lessons (4 per stage) with valid demo fretboards, quizzes & 3-way links', () => {
    expect(LESSON_LEVELS.length).toBe(4);
    expect(LESSONS.length).toBe(16);

    for (const lvl of LESSON_LEVELS) {
      const stageLessons = getLessonsByLevel(lvl.level);
      expect(stageLessons.length).toBe(4);
    }

    LESSONS.forEach((lesson, idx) => {
      expect(lesson.order).toBe(idx + 1);
      expect(lesson.objectivesZh.length).toBeGreaterThanOrEqual(2);
      expect(lesson.keyPointsZh.length).toBeGreaterThanOrEqual(3);

      // Interactive Demo Fretboard config validity
      expect(tuningIds.has(lesson.demoFretboard.tuningId)).toBe(true);
      if (lesson.demoFretboard.scaleId) {
        expect(scaleIds.has(lesson.demoFretboard.scaleId)).toBe(true);
      }
      if (lesson.demoFretboard.chordQualityId) {
        expect(chordIds.has(lesson.demoFretboard.chordQualityId)).toBe(true);
      }

      // Quizzes validity
      expect(lesson.quizzes.length).toBeGreaterThanOrEqual(2);
      for (const q of lesson.quizzes) {
        expect(q.options.length).toBeGreaterThanOrEqual(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanationZh.length).toBeGreaterThan(5);
      }

      // 3-way links validity
      expect(lesson.relatedAtlasNodeIds.length).toBeGreaterThanOrEqual(1);
      for (const nid of lesson.relatedAtlasNodeIds) expect(atlasIds.has(nid)).toBe(true);
      for (const tid of lesson.relatedTopicIds) expect(topicIds.has(tid)).toBe(true);

      const wl = lesson.workbenchLink;
      if (wl.tuningId) expect(tuningIds.has(wl.tuningId)).toBe(true);
      if (wl.scaleId) expect(scaleIds.has(wl.scaleId)).toBe(true);
      if (wl.chordQualityId) expect(chordIds.has(wl.chordQualityId)).toBe(true);
      if (wl.progressionTemplateId) expect(templateIds.has(wl.progressionTemplateId)).toBe(true);
      if (wl.topicId) expect(topicIds.has(wl.topicId)).toBe(true);
    });
  });

  it('indexes Module G topics and L1-L4 lessons in global bilingual search', () => {
    const tritoneHits = searchGlobalKnowledge('三全音替代');
    expect(tritoneHits.some((e) => e.kind === 'topic' && e.targetId === 'tritone-substitution')).toBe(
      true,
    );

    const dualGuitarHits = searchGlobalKnowledge('双吉他');
    expect(dualGuitarHits.some((e) => e.kind === 'topic' && e.targetId === 'dual-guitar-bands')).toBe(
      true,
    );

    const lessonHits = searchGlobalKnowledge('八度定位');
    expect(lessonHits.some((e) => e.kind === 'lesson' && e.targetId === 'l1-4')).toBe(true);
  });

  it('serializes, restores, and computes L1-L4 learning mastery accurately', () => {
    const state = {
      ...createEmptyLearningProgress(),
      completedLessonIds: ['l1-1', 'l1-2', 'l1-3', 'l1-4', 'l2-1', 'l1-1'],
      quizRecords: {
        'l1-1': { correct: 2, total: 2, updatedAt: 1700000000000 },
      },
    };
    const json = serializeLearningProgress(state);
    const restored = deserializeLearningProgress(json);
    expect(restored.completedLessonIds).toEqual(['l1-1', 'l1-2', 'l1-3', 'l1-4', 'l2-1']);
    expect(restored.quizRecords['l1-1'].correct).toBe(2);

    // Corrupt storage falls back cleanly
    expect(deserializeLearningProgress('{broken-json').completedLessonIds).toEqual([]);

    const mastery = computeLearningMastery(restored.completedLessonIds, LESSONS);
    expect(mastery.totalCompleted).toBe(5);
    expect(mastery.totalLessons).toBe(16);
    expect(mastery.overallPercent).toBe(31);
    expect(mastery.byLevel.find((b) => b.level === 'L1')?.percent).toBe(100);
    expect(mastery.byLevel.find((b) => b.level === 'L2')?.percent).toBe(25);
    expect(mastery.byLevel.find((b) => b.level === 'L3')?.percent).toBe(0);
  });
});
