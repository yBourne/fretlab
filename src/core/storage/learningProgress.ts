import type { LessonItem, LessonLevel } from '../../data/lessons';

export interface LessonQuizRecord {
  correct: number;
  total: number;
  updatedAt: number;
}

export interface LearningProgressState {
  schemaVersion: 1;
  completedLessonIds: string[];
  quizRecords: Record<string, LessonQuizRecord>;
}

const STORAGE_KEY = 'fretlab:v1:learning-progress';

export function createEmptyLearningProgress(): LearningProgressState {
  return {
    schemaVersion: 1,
    completedLessonIds: [],
    quizRecords: {},
  };
}

export function serializeLearningProgress(state: LearningProgressState): string {
  return JSON.stringify(state);
}

export function deserializeLearningProgress(raw: string | null): LearningProgressState {
  if (!raw) return createEmptyLearningProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const completed = Array.isArray(parsed.completedLessonIds)
      ? Array.from(new Set(parsed.completedLessonIds.filter((x): x is string => typeof x === 'string')))
      : [];
    const quizRecords: Record<string, LessonQuizRecord> = {};
    if (parsed.quizRecords && typeof parsed.quizRecords === 'object') {
      for (const [k, v] of Object.entries(parsed.quizRecords)) {
        if (v && typeof v.correct === 'number' && typeof v.total === 'number') {
          quizRecords[k] = {
            correct: v.correct,
            total: v.total,
            updatedAt: typeof v.updatedAt === 'number' ? v.updatedAt : Date.now(),
          };
        }
      }
    }
    return { schemaVersion: 1, completedLessonIds: completed, quizRecords };
  } catch {
    return createEmptyLearningProgress();
  }
}

export function loadLearningProgress(): LearningProgressState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createEmptyLearningProgress();
  }
  try {
    return deserializeLearningProgress(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createEmptyLearningProgress();
  }
}

export function saveLearningProgress(state: LearningProgressState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeLearningProgress(state));
  } catch {
    // Ignore storage errors gracefully
  }
}

export interface StageMasterySummary {
  level: LessonLevel;
  completed: number;
  total: number;
  percent: number;
}

export function computeLearningMastery(
  completedIds: readonly string[],
  lessons: readonly LessonItem[],
): {
  totalCompleted: number;
  totalLessons: number;
  overallPercent: number;
  byLevel: StageMasterySummary[];
} {
  const doneSet = new Set(completedIds);
  const levels: LessonLevel[] = ['L1', 'L2', 'L3', 'L4'];
  const byLevel = levels.map((level) => {
    const group = lessons.filter((l) => l.level === level);
    const completed = group.filter((l) => doneSet.has(l.id)).length;
    const total = group.length;
    return {
      level,
      completed,
      total,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  const totalLessons = lessons.length;
  const totalCompleted = lessons.filter((l) => doneSet.has(l.id)).length;
  const overallPercent = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

  return { totalCompleted, totalLessons, overallPercent, byLevel };
}
