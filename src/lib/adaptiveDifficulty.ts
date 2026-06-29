/**
 * Adaptive Difficulty Utility
 * Selects a specified number of questions from the bank for a session,
 * filtering them by Easy, Medium, and Hard percentages, with fallback handling.
 */

export interface Question {
  id: number;
  type: string;
  difficulty: 'easy' | 'medium' | 'hard' | string;
  title: string;
  subtitle: string;
  instructions: string;
  data: any;
}

export interface SessionConfig {
  easyPercent?: number;      // Target percentage of easy questions (e.g. 30 for 30%)
  mediumPercent?: number;    // Target percentage of medium questions (e.g. 40 for 40%)
  hardPercent?: number;      // Target percentage of hard questions (e.g. 30 for 30%)
  totalQuestions?: number;   // Total questions for the session (default 10)
}

/**
 * Fisher-Yates shuffle algorithm for robust randomizing
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Generates an adaptive learning session from a pool of questions
 */
export function generateAdaptiveSession(
  questionPool: Question[],
  config: SessionConfig = {}
): Question[] {
  if (!questionPool || questionPool.length === 0) {
    return [];
  }

  const totalQuestions = config.totalQuestions ?? 10;
  const easyPct = config.easyPercent ?? 30;
  const mediumPct = config.mediumPercent ?? 40;
  const hardPct = config.hardPercent ?? 30;

  // Validate percentages sum up to 100 roughly, if not normalize
  const pctSum = easyPct + mediumPct + hardPct;
  const factor = pctSum > 0 ? 100 / pctSum : 1;
  
  // Calculate raw target counts
  const targetEasyCount = Math.round((easyPct * factor * totalQuestions) / 100);
  const targetMediumCount = Math.round((mediumPct * factor * totalQuestions) / 100);
  const targetHardCount = totalQuestions - targetEasyCount - targetMediumCount;

  // Group pool by difficulty
  const easyPool = shuffleArray(questionPool.filter(q => q.difficulty === 'easy'));
  const mediumPool = shuffleArray(questionPool.filter(q => q.difficulty === 'medium'));
  const hardPool = shuffleArray(questionPool.filter(q => q.difficulty === 'hard'));

  const selectedQuestions: Question[] = [];

  // Helper to draw up to 'count' items from a pool
  const drawFromPool = (pool: Question[], count: number): Question[] => {
    return pool.splice(0, Math.min(count, pool.length));
  };

  // Draw target allocations
  const selectedEasy = drawFromPool(easyPool, targetEasyCount);
  const selectedMedium = drawFromPool(mediumPool, targetMediumCount);
  const selectedHard = drawFromPool(hardPool, targetHardCount);

  selectedQuestions.push(...selectedEasy, ...selectedMedium, ...selectedHard);

  // If we still need more questions to meet the quota (due to pool starvation)
  let remainingNeeded = totalQuestions - selectedQuestions.length;
  if (remainingNeeded > 0) {
    // Collect remaining available questions across all pools
    const fallbackPool = shuffleArray([...easyPool, ...mediumPool, ...hardPool]);
    const extraQuestions = drawFromPool(fallbackPool, remainingNeeded);
    selectedQuestions.push(...extraQuestions);
  }

  // Final sanity check: if we somehow exceeded the quota (due to rounding)
  if (selectedQuestions.length > totalQuestions) {
    return selectedQuestions.slice(0, totalQuestions);
  }

  // Shuffle the final list so the session difficulty has a pleasant natural order,
  // or return them in grouped order depending on pedagogical style.
  // Sorting by difficulty (easy -> medium -> hard) creates an encouraging learning curve!
  const difficultyOrder: Record<string, number> = { easy: 1, medium: 2, hard: 3 };
  return selectedQuestions.sort((a, b) => {
    const diffA = difficultyOrder[a.difficulty] ?? 4;
    const diffB = difficultyOrder[b.difficulty] ?? 4;
    return diffA - diffB;
  });
}
