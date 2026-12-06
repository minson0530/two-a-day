// Wires the Today screen to Firestore. The screen itself only gets data and
// callbacks, so the dev preview can render it without a backend.
import type { CircleData } from '../../hooks/useCircleData';
import type { Circle } from '../../lib/types';
import type { Tab } from '../../components/TabBar';
import { loadWordBank } from '../../content/wordbank';
import { pickDistractors } from '../../game/distractors';
import { seededRng } from '../../game/random';
import { myWordsOn, streakAfterPost, studyReward } from '../../game/today';
import { deleteWord, postWord, studyWord } from '../../lib/db';
import { friendlyError } from '../../lib/errors';
import { TodayScreen, type TodayView } from './TodayScreen';
import type { WordDraft } from './AddWord';

interface Props {
  circle: Circle;
  uid: string;
  today: string;
  data: CircleData;
  onOpenCircle: () => void;
  onOpenTab: (t: Tab) => void;
  initialView?: TodayView;
}

export function TodayTab({ circle, uid, today, data, onOpenCircle, onOpenTab, initialView }: Props) {
  async function onPost(draft: WordDraft) {
    try {
      const bank = await loadWordBank();
      const first = draft.senses[0]!;
      const distractors = pickDistractors(
        { word: draft.word, pos: first.pos, def: first.def },
        bank,
        seededRng(draft.word.toLowerCase()),
      );
      const postedAfter = myWordsOn(data.words, uid, today).length + 1;
      const streak = streakAfterPost(data.player, today, postedAfter);
      await postWord(circle.id, uid, today, { ...draft, distractors }, streak);
    } catch (err) {
      throw new Error(friendlyError(err, 'We couldn’t save your word. Check your connection and try again.'));
    }
  }

  async function onStudy(wid: string): Promise<number> {
    const coins = studyReward(data.menu, data.words, uid, today);
    await studyWord(circle.id, uid, wid, today, coins);
    return coins;
  }

  return (
    <TodayScreen
      circleName={circle.name}
      uid={uid}
      today={today}
      data={data}
      onOpenCircle={onOpenCircle}
      onOpenTab={onOpenTab}
      onPost={onPost}
      onStudy={onStudy}
      onDelete={(wid) => deleteWord(circle.id, uid, wid)}
      initialView={initialView}
    />
  );
}
