import { useEffect, useState } from 'react';
import { getMembers, watchMyAnswers, watchMyMenu, watchPlayers, watchWords } from '../lib/db';
import { friendlyError } from '../lib/errors';
import { EMPTY_PLAYER, type Answer, type Circle, type Member, type MenuEntry, type Player, type Word } from '../lib/types';

/** Everything the circle's screens need, kept live. */
export interface CircleData {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  words: Word[];
  menu: MenuEntry[];
  answers: Answer[];
  /** This user's player doc (starter values until the first coins). */
  player: Player;
  /** Every member's player doc, by uid. */
  players: Record<string, Player>;
  members: Member[];
}

export const EMPTY_CIRCLE_DATA: CircleData = {
  status: 'loading',
  words: [],
  menu: [],
  answers: [],
  player: EMPTY_PLAYER,
  players: {},
  members: [],
};

export function useCircleData(circle: Circle, uid: string): CircleData {
  const [words, setWords] = useState<Word[] | null>(null);
  const [menu, setMenu] = useState<MenuEntry[] | null>(null);
  const [answers, setAnswers] = useState<Answer[] | null>(null);
  const [players, setPlayers] = useState<Record<string, Player> | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState<string>();

  const cid = circle.id;
  const memberKey = circle.members.join(',');

  useEffect(() => {
    setWords(null);
    setMenu(null);
    setAnswers(null);
    setPlayers(null);
    setError(undefined);
    const fail = (err: unknown) => setError(friendlyError(err, 'We couldn’t load your circle. Please try again.'));
    const subs = [
      watchWords(cid, setWords, fail),
      watchMyMenu(cid, uid, setMenu, fail),
      watchMyAnswers(cid, uid, setAnswers, fail),
      watchPlayers(cid, setPlayers, fail),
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

  const loading = words === null || menu === null || answers === null || players === null;
  return {
    status: error ? 'error' : loading ? 'loading' : 'ready',
    error,
    words: words ?? [],
    menu: menu ?? [],
    answers: answers ?? [],
    player: players?.[uid] ?? EMPTY_PLAYER,
    players: players ?? {},
    members,
  };
}

/** A member's short name, or "Friend" while profiles load. */
export function nameOf(members: Member[], uid: string): string {
  return members.find((m) => m.uid === uid)?.shortName ?? 'Friend';
}
