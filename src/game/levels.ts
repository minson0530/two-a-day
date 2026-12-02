// Word levels, quiz formats and the review schedule (SPEC 2b).
import { CAFE, LEVELS } from './config';
import { addDays } from '../lib/day';
import type { Answer } from '../lib/types';

export type QuizFormat = 1 | 2 | 3 | 4 | 5;

/** The quiz format for a level. Fill-the-blank (3) needs an example, else 2. */
export function quizFormat(level: number, hasExample: boolean): QuizFormat {
  const l = Math.max(LEVELS.min, Math.min(LEVELS.max, Math.round(level))) as QuizFormat;
  return l === 3 && !hasExample ? 2 : l;
}

export type AnswerUpdate = Pick<Answer, 'level' | 'mastered' | 'rightCount' | 'wrongCount' | 'lastDay'> & {
  nextReview: string | null;
};

/** The answer doc after one try. Right: level +1 (mastered after level 5). Wrong: level −1, review soon. */
export function applyAnswer(prev: Answer | undefined, ok: boolean, today: string): AnswerUpdate {
  const level = prev?.level ?? LEVELS.min;
  const rightCount = (prev?.rightCount ?? 0) + (ok ? 1 : 0);
  const wrongCount = (prev?.wrongCount ?? 0) + (ok ? 0 : 1);
  if (ok) {
    const mastered = level >= LEVELS.max;
    return {
      level: Math.min(LEVELS.max, level + 1),
      mastered,
      rightCount,
      wrongCount,
      lastDay: today,
      nextReview: mastered ? addDays(today, CAFE.masteredReviewDays) : null,
    };
  }
  const gaps = CAFE.reviewAfterDays;
  const gap = gaps[Math.min(wrongCount - 1, gaps.length - 1)]!;
  return {
    level: Math.max(LEVELS.min, level - 1),
    mastered: false,
    rightCount,
    wrongCount,
    lastDay: today,
    nextReview: addDays(today, gap),
  };
}
