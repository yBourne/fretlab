import type { DrillType } from '../drills/drillEngine';

export interface DrillCategoryStats {
  attempts: number;
  correct: number;
  currentStreak: number;
  bestStreak: number;
  highScore: number;
}

export interface WeakSpotEntry {
  key: string;
  labelZh: string;
  attempts: number;
  misses: number;
}

export interface PracticeStatsState {
  schemaVersion: 1;
  byDrill: Record<DrillType, DrillCategoryStats>;
  weakSpots: Record<string, WeakSpotEntry>;
  totalSessions: number;
  lastPracticedAt: number | null;
}

const STORAGE_KEY = 'fretlab:v1:practice-stats';

function emptyCategory(): DrillCategoryStats {
  return { attempts: 0, correct: 0, currentStreak: 0, bestStreak: 0, highScore: 0 };
}

export function createEmptyPracticeStats(): PracticeStatsState {
  return {
    schemaVersion: 1,
    byDrill: {
      'fretboard-note': emptyCategory(),
      'interval-ear': emptyCategory(),
      'chord-ear': emptyCategory(),
      'scale-pitch': emptyCategory(),
    },
    weakSpots: {},
    totalSessions: 0,
    lastPracticedAt: null,
  };
}

export function recordDrillOutcome(
  prev: PracticeStatsState,
  drillType: DrillType,
  isCorrect: boolean,
  weakSpotKey: string,
  weakSpotLabelZh: string,
): PracticeStatsState {
  const cat = prev.byDrill[drillType] ?? emptyCategory();
  const nextStreak = isCorrect ? cat.currentStreak + 1 : 0;
  const nextBest = Math.max(cat.bestStreak, nextStreak);
  const nextCorrect = cat.correct + (isCorrect ? 1 : 0);
  const nextScore = Math.max(cat.highScore, nextStreak * 100);

  const prevSpot = prev.weakSpots[weakSpotKey] ?? {
    key: weakSpotKey,
    labelZh: weakSpotLabelZh,
    attempts: 0,
    misses: 0,
  };

  return {
    schemaVersion: 1,
    byDrill: {
      ...prev.byDrill,
      [drillType]: {
        attempts: cat.attempts + 1,
        correct: nextCorrect,
        currentStreak: nextStreak,
        bestStreak: nextBest,
        highScore: nextScore,
      },
    },
    weakSpots: {
      ...prev.weakSpots,
      [weakSpotKey]: {
        ...prevSpot,
        labelZh: weakSpotLabelZh,
        attempts: prevSpot.attempts + 1,
        misses: prevSpot.misses + (isCorrect ? 0 : 1),
      },
    },
    totalSessions: prev.totalSessions + 1,
    lastPracticedAt: Date.now(),
  };
}

export function getTopWeakSpots(
  stats: PracticeStatsState,
  limit = 5,
): Array<WeakSpotEntry & { missRate: number }> {
  return Object.values(stats.weakSpots)
    .filter((w) => w.misses > 0)
    .map((w) => ({
      ...w,
      missRate: Math.round((w.misses / Math.max(1, w.attempts)) * 100),
    }))
    .sort((a, b) => b.misses - a.misses || b.missRate - a.missRate)
    .slice(0, limit);
}

export function deserializePracticeStats(raw: string | null): PracticeStatsState {
  if (!raw) return createEmptyPracticeStats();
  try {
    const parsed = JSON.parse(raw) as Partial<PracticeStatsState>;
    const base = createEmptyPracticeStats();
    if (parsed.byDrill && typeof parsed.byDrill === 'object') {
      for (const key of Object.keys(base.byDrill) as DrillType[]) {
        const entry = parsed.byDrill[key];
        if (entry && typeof entry.attempts === 'number' && typeof entry.correct === 'number') {
          base.byDrill[key] = {
            attempts: Math.max(0, entry.attempts),
            correct: Math.max(0, entry.correct),
            currentStreak: Math.max(0, entry.currentStreak ?? 0),
            bestStreak: Math.max(0, entry.bestStreak ?? 0),
            highScore: Math.max(0, entry.highScore ?? 0),
          };
        }
      }
    }
    if (parsed.weakSpots && typeof parsed.weakSpots === 'object') {
      for (const [k, v] of Object.entries(parsed.weakSpots)) {
        if (v && typeof v.attempts === 'number' && typeof v.misses === 'number') {
          base.weakSpots[k] = {
            key: k,
            labelZh: typeof v.labelZh === 'string' ? v.labelZh : k,
            attempts: Math.max(0, v.attempts),
            misses: Math.max(0, v.misses),
          };
        }
      }
    }
    base.totalSessions = typeof parsed.totalSessions === 'number' ? parsed.totalSessions : 0;
    base.lastPracticedAt = typeof parsed.lastPracticedAt === 'number' ? parsed.lastPracticedAt : null;
    return base;
  } catch {
    return createEmptyPracticeStats();
  }
}

export function loadPracticeStats(): PracticeStatsState {
  if (typeof window === 'undefined' || !window.localStorage) return createEmptyPracticeStats();
  try {
    return deserializePracticeStats(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createEmptyPracticeStats();
  }
}

export function savePracticeStats(stats: PracticeStatsState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota errors
  }
}
