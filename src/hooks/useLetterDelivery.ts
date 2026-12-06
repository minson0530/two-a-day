// Delivers letters that are due today (game/letters.ts) when the circle's data is ready.
import { useEffect, useRef } from 'react';
import { catalog } from '../content/catalog';
import { dueLetters, type LetterTemplate } from '../game/letters';
import { deliverLetters } from '../lib/db';
import type { CircleData } from './useCircleData';

export function useLetterDelivery(cid: string, uid: string, today: string, data: CircleData): void {
  // Each letter is attempted once per session; a failed write tries again next time.
  const tried = useRef(new Set<string>());
  const ready = data.status === 'ready';
  const due = ready
    ? dueLetters({
        uid,
        today,
        guests: data.guests,
        letters: data.letters,
        words: data.words,
        menu: data.menu,
        answers: data.answers,
        templates: catalog.letters as LetterTemplate[],
      }).filter((l) => !tried.current.has(`${cid}/${l.letterId}`))
    : [];
  const key = due.map((l) => l.letterId).join(',');

  useEffect(() => {
    if (!key) return;
    for (const l of due) tried.current.add(`${cid}/${l.letterId}`);
    deliverLetters(cid, due).catch(() => {
      /* letters are a treat, not a must; they arrive another time */
    });
    // `due` is recomputed every render; `key` names the letters, so it's the dependency.
  }, [cid, key]);
}
