import { THEORY_TOPICS } from '../../data/advancedTopics';
import { ATLAS_NODES } from '../../data/atlasGraph';
import type { DeepLinkPayload } from '../../data/deepLink';
import { LESSONS } from '../../data/lessons';
import { INTERVAL_QUICK_TABLE } from '../../data/quickReference';
import { STYLE_LICKS } from '../../data/styleLicks';
import { STYLE_PROFILES } from '../../data/styleProfiles';
import { CHORD_QUALITIES, SCALES } from '../../theory';

export type SearchEntryKind =
  | 'atlas-node'
  | 'scale'
  | 'chord'
  | 'style'
  | 'lick'
  | 'quick-ref'
  | 'topic'
  | 'lesson';

export interface SearchEntry {
  id: string;
  kind: SearchEntryKind;
  kindLabelZh: string;
  targetId: string;
  titleZh: string;
  titleEn: string;
  keywords: string[];
  snippetZh: string;
  deepLink: DeepLinkPayload;
}

let cachedIndex: SearchEntry[] | null = null;

export function buildGlobalSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;

  const entries: SearchEntry[] = [];

  // 1. Atlas Graph Nodes
  for (const node of ATLAS_NODES) {
    entries.push({
      id: `atlas:${node.id}`,
      kind: 'atlas-node',
      kindLabelZh: '知识图谱',
      targetId: node.id,
      titleZh: node.titleZh,
      titleEn: node.titleEn,
      keywords: [node.id, node.domain, ...node.formulaOrKeyPoints],
      snippetZh: node.briefZh,
      deepLink: { space: 'atlas', atlasTab: 'graph', focusItemId: node.id },
    });
  }

  // 2. Module G: 11 Advanced Theory & Arrangement Topics
  for (const topic of THEORY_TOPICS) {
    entries.push({
      id: `topic:${topic.id}`,
      kind: 'topic',
      kindLabelZh: topic.section === 'arrangement' ? '编曲专题' : '进阶乐理',
      targetId: topic.id,
      titleZh: topic.titleZh,
      titleEn: topic.titleEn,
      keywords: [topic.id, topic.section, ...topic.keyTakeawaysZh],
      snippetZh: topic.taglineZh,
      deepLink: { space: 'atlas', atlasTab: 'encyclopedia', topicId: topic.id },
    });
  }

  // 3. Space 2: 16 L1-L4 Structured Lessons
  for (const lesson of LESSONS) {
    entries.push({
      id: `lesson:${lesson.id}`,
      kind: 'lesson',
      kindLabelZh: `${lesson.level} 课程`,
      targetId: lesson.id,
      titleZh: `${lesson.level}-${lesson.order} ${lesson.titleZh}`,
      titleEn: lesson.titleEn,
      keywords: [lesson.id, lesson.level, ...lesson.objectivesZh],
      snippetZh: lesson.summaryZh,
      deepLink: { space: 'learning', learningTab: 'path', lessonId: lesson.id },
    });
  }

  // 4. All 25 Scales
  for (const sc of SCALES) {
    entries.push({
      id: `scale:${sc.id}`,
      kind: 'scale',
      kindLabelZh: '音阶与调式',
      targetId: sc.id,
      titleZh: sc.nameZh,
      titleEn: sc.nameEn,
      keywords: [sc.id, sc.familyId, sc.formulaText, ...sc.suitableChords],
      snippetZh: `${sc.formulaText} · ${sc.moodZh}`,
      deepLink: { space: 'workbench', subView: 'scales', scaleId: sc.id },
    });
  }

  // 5. All 23 Chord Qualities
  for (const q of CHORD_QUALITIES) {
    entries.push({
      id: `chord:${q.id}`,
      kind: 'chord',
      kindLabelZh: '和弦库',
      targetId: q.id,
      titleZh: `${q.nameZh} (${q.symbol || 'Maj'})`,
      titleEn: q.nameEn,
      keywords: [q.id, q.symbol || 'maj', q.category, q.formulaText],
      snippetZh: `${q.formulaText} · ${q.moodZh}`,
      deepLink: { space: 'workbench', subView: 'chords', chordQualityId: q.id },
    });
  }

  // 6. 6 Electric Guitar Style Profiles
  for (const st of STYLE_PROFILES) {
    entries.push({
      id: `style:${st.id}`,
      kind: 'style',
      kindLabelZh: '风格实战',
      targetId: st.id,
      titleZh: `${st.nameZh}风格实战`,
      titleEn: st.nameEn,
      keywords: [
        st.id,
        ...st.coreScaleIds,
        ...st.signatureTechniquesZh.map((t) => `${t.nameZh} ${t.nameEn}`),
      ],
      snippetZh: st.summaryZh,
      deepLink: { space: 'atlas', atlasTab: 'styles', focusItemId: st.id },
    });
  }

  // 7. 12 Style Licks / Riffs
  for (const lick of STYLE_LICKS) {
    entries.push({
      id: `lick:${lick.id}`,
      kind: 'lick',
      kindLabelZh: '示范乐句',
      targetId: lick.id,
      titleZh: lick.titleZh,
      titleEn: lick.titleEn,
      keywords: [lick.id, lick.styleId, lick.scaleId, lick.tuningId],
      snippetZh: lick.descriptionZh,
      deepLink: { space: 'atlas', atlasTab: 'styles', focusItemId: lick.styleId },
    });
  }

  // 8. Quick Reference Intervals
  for (const iv of INTERVAL_QUICK_TABLE) {
    entries.push({
      id: `ref-iv:${iv.semitones}`,
      kind: 'quick-ref',
      kindLabelZh: '速查总表',
      targetId: `interval-${iv.semitones}`,
      titleZh: `${iv.nameZh} (${iv.label})`,
      titleEn: iv.nameEn,
      keywords: [iv.label, `${iv.semitones}半音`, iv.fretboardShapeZh],
      snippetZh: `${iv.consonanceZh} · ${iv.fretboardShapeZh}`,
      deepLink: { space: 'atlas', atlasTab: 'reference', focusItemId: 'intervals' },
    });
  }

  cachedIndex = entries;
  return entries;
}

/**
 * Weighted case-insensitive bilingual global search (< 5ms).
 */
export function searchGlobalKnowledge(query: string, limit = 24): SearchEntry[] {
  const q = query.trim().toLowerCase();
  const all = buildGlobalSearchIndex();
  if (!q) return all.slice(0, limit);

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: Array<{ entry: SearchEntry; score: number }> = [];

  for (const entry of all) {
    const zh = entry.titleZh.toLowerCase();
    const en = entry.titleEn.toLowerCase();
    const kw = entry.keywords.join(' ').toLowerCase();
    const sn = entry.snippetZh.toLowerCase();
    const combined = `${zh} ${en} ${kw} ${sn}`;

    let allTokensMatch = true;
    let score = 0;

    for (const tok of tokens) {
      if (!combined.includes(tok)) {
        allTokensMatch = false;
        break;
      }
      if (zh === tok || en === tok) score += 100;
      else if (zh.startsWith(tok) || en.startsWith(tok)) score += 60;
      else if (zh.includes(tok) || en.includes(tok)) score += 40;
      else if (kw.includes(tok)) score += 22;
      else if (sn.includes(tok)) score += 10;
    }

    if (allTokensMatch && score > 0) {
      scored.push({ entry, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);
}
