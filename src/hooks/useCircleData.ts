import { useEffect, useState } from 'react';
import { getMembers, watchMyAnswers, watchMyGuests, watchMyLetters, watchMyMenu, watchNudges, watchPlayers, watchWords } from '../lib/db';
import type { LetterDoc } from '../game/letters';
import { friendlyError } from '../lib/errors';
import {
  EMPTY_PLAYER,
  type Answer,
  type Circle,
  type GuestProgress,
  type Member,
  type MenuEntry,
  type Nudge,
  type Player,
  type Word,
} from '../lib/types';

/** Everything the circle's screens need, kept live. */
export interface CircleData {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  words: Word[];
  menu: MenuEntry[];
  answers: Answer[];
  /** This user's friendship with each guest met so far. */
  guests: GuestProgress[];
  /** This user's player doc (starter values until the first coins). */
  player: Player;
  /** Every member's player doc, by uid. */
  players: Record<string, Player>;
  members: Member[];
  /** Every nudge in the circle (the street shows sent ones, the banner received ones). */
  nudges: Nudge[];
  /** This user's letters from guests. */
  letters: LetterDoc[];
}

export const EMPTY_CIRCLE_DATA: CircleData = {
  status: 'loading',
  words: [],
  menu: [],
  answers: [],
  guests: [],
  player: EMPTY_PLAYER,
  players: {},
  members: [],
  nudges: [],
  letters: [],
};

export function useCircleData(circle: Circle, uid: string): CircleData {
  const [words, setWords] = useState<Word[] | null>(null);
  const [menu, setMenu] = useState<MenuEntry[] | null>(null);
  const [answers, setAnswers] = useState<Answer[] | null>(null);
  const [guests, setGuests] = useState<GuestProgress[] | null>(null);
  const [players, setPlayers] = useState<Record<string, Player> | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [letters, setLetters] = useState<LetterDoc[] | null>(null);
  const [error, setError] = useState<string>();

  const cid = circle.id;
  const memberKey = circle.members.join(',');

  useEffect(() => {
    setWords(null);
    setMenu(null);
    setAnswers(null);
    setGuests(null);
    setPlayers(null);
    setLetters(null);
    setError(undefined);
    const fail = (err: unknown) => setError(friendlyError(err, 'We couldn’t load your circle. Please try again.'));
    const subs = [
      watchWords(cid, setWords, fail),
      watchMyMenu(cid, uid, setMenu, fail),
      watchMyAnswers(cid, uid, setAnswers, fail),
      watchMyGuests(cid, uid, setGuests, fail),
      watchPlayers(cid, setPlayers, fail),
      // Nudges are a nice-to-have: an error here shouldn't block the app.
      watchNudges(cid, setNudges, () => setNudges([])),
      watchMyLetters(cid, uid, setLetters, fail),
    ];
    return () => subs.forEach((u) => u());
  }, [cid, uid]);

  useEffect(() => {
    let live = true;
    getMembers(memberKey.split(','))
      .then((m) => live && setMembers(m))
      .catch(() => {
        /* names are nice-to-have; screens fall back to "Friend" */
      });
    return () => {
      live = false;
    };
  }, [memberKey]);

  const loading =
    words === null || menu === null || answers === null || guests === null || players === null || letters === null;
  return {
    status: error ? 'error' : loading ? 'loading' : 'ready',
    error,
    words: words ?? [],
    menu: menu ?? [],
    answers: answers ?? [],
    guests: guests ?? [],
    player: players?.[uid] ?? EMPTY_PLAYER,
    players: players ?? {},
    members,
    nudges,
    letters: letters ?? [],
  };
}

/** A member's short name, or "Friend" while profiles load. */
export function nameOf(members: Member[], uid: string): string {
  return members.find((m) => m.uid === uid)?.shortName ?? 'Friend';
}
