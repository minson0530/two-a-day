// Today tab: your 2 words, the café and new-recipe cards, other members'
// words, plus the New recipes, Recipe book and Practice views.
import { useState } from 'react';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { Character } from '../../art/Character';
import { CAFE, COINS, WORDS_PER_DAY } from '../../game/config';
import { myWordsOn, newRecipes, postProblem, readyForGuests, shownStreak, type BookEntry } from '../../game/today';
import { CoinPill, PlayerAvatar, StreakPill } from '../../components/ui';
import { WordCard } from '../../components/WordCard';
import { DeleteButton } from '../../components/DeleteButton';
import type { Tab } from '../../components/TabBar';
import { AddWord, type WordDraft } from './AddWord';
import { NewRecipes } from '../recipes/NewRecipes';
import { RecipeBook } from '../book/RecipeBook';
import { Practice } from '../book/Practice';
import type { Entry } from '../../lib/dictionary';

export type TodayView =
  | { kind: 'home' }
  | { kind: 'recipes' }
  | { kind: 'book'; q?: string }
  | { kind: 'practice'; entries: BookEntry[] };

export interface TodayProps {
  circleName: string;
  uid: string;
  today: string;
  data: CircleData;
  onOpenCircle: () => void;
  onOpenTab: (t: Tab) => void;
  onPost: (draft: WordDraft) => Promise<void>;
  /** Study a word; resolves to the coins earned. */
  onStudy: (wid: string) => Promise<number>;
  /** Delete one of your own words. */
  onDelete: (wid: string) => Promise<void>;
  /** Where to start: the dev preview, or the recipe book from a letter. */
  initialView?: TodayView;
  previewLookup?: { query: string; entries: Entry[] };
}

export function TodayScreen(props: TodayProps) {
  const [view, setView] = useState<TodayView>(props.initialView ?? { kind: 'home' });
  const home = () => setView({ kind: 'home' });
  const { data, uid, today } = props;

  if (view.kind === 'recipes') {
    return <NewRecipes data={data} uid={uid} today={today} onStudy={props.onStudy} onBack={home} />;
  }
  if (view.kind === 'book') {
    return (
      <RecipeBook
        data={data}
        uid={uid}
        onBack={home}
        onPractice={(entries) => setView({ kind: 'practice', entries })}
        initialQuery={view.q}
      />
    );
  }
  if (view.kind === 'practice') {
    return <Practice entries={view.entries} members={data.members} uid={uid} onBack={() => setView({ kind: 'book' })} />;
  }
  return <TodayHome {...props} onOpenRecipes={() => setView({ kind: 'recipes' })} onOpenBook={() => setView({ kind: 'book' })} />;
}

function TodayHome({
  circleName,
  uid,
  today,
  data,
  onOpenCircle,
  onOpenTab,
  onPost,
  onDelete,
  onOpenRecipes,
  onOpenBook,
  previewLookup,
}: TodayProps & { onOpenRecipes: () => void; onOpenBook: () => void }) {
  const { words, menu, answers, player, members } = data;
  const mine = myWordsOn(words, uid, today);
  const recipes = newRecipes(words, menu, uid);
  const ready = readyForGuests(words, menu, answers, uid, today);
  const guests = Math.min(ready.length, CAFE.maxNewWordGuests);
  const others = words.filter((w) => w.by !== uid && w.day === today).sort((a, b) => a.at - b.at);
  const otherUids = members.filter((m) => m.uid !== uid).map((m) => m.uid);
  const othersLabel = otherUids.length === 1 ? `${nameOf(members, otherUids[0]!)}’s` : 'Your circle’s';
  const recipeFrom = [...new Set(recipes.map((w) => w.by))];
  const recipeFromLabel = recipeFrom.length === 1 ? nameOf(members, recipeFrom[0]!) : 'your circle';

  return (
    <div className="stack today">
      <header className="today-head">
        <PlayerAvatar player={player} size={64} />
        <div className="today-head-text">
          <button type="button" className="circle-link" onClick={onOpenCircle} aria-label={`${circleName}. Open circle menu`}>
            {circleName} <span aria-hidden="true">▾</span>
          </button>
          <h1 className="h1">Today</h1>
        </div>
        <div className="pills">
          <CoinPill coins={player.coins} />
          <StreakPill days={shownStreak(player, today)} />
        </div>
      </header>

      <div className="row section-row">
        <h2 className="h2">Your 2 words</h2>
        <span className="spacer" />
        <span className={`count-chip${mine.length >= WORDS_PER_DAY ? ' done' : ''}`}>
          {mine.length} of {WORDS_PER_DAY}
        </span>
      </div>

      {mine.map((w) => (
        <WordCard key={w.id} w={w} badge={`+${COINS.wordPosted} coins`}>
          <DeleteButton onDelete={() => onDelete(w.id)} />
        </WordCard>
      ))}

      {mine.length < WORDS_PER_DAY ? (
        <AddWord
          key={mine.length}
          slot={mine.length + 1}
          problem={(word, n) => postProblem(words, uid, today, word, n)}
          onSave={onPost}
          initial={previewLookup}
        />
      ) : (
        <p className="notice done-note">You posted both words today. See you tomorrow!</p>
      )}

      <button type="button" className="big-card cafe-card" onClick={() => onOpenTab('cafe')}>
        <span className="big-card-art">
          <Character animal="giraffe" crop="head" size={64} />
        </span>
        <span className="big-card-text">
          {guests > 0 ? (
            <>
              <strong>Your café is open</strong>
              <span>
                {guests} {guests === 1 ? 'guest' : 'guests'} today · up to {guests * COINS.rightAnswer + COINS.allGuestsServedBonus} coins
              </span>
            </>
          ) : (
            <>
              <strong>Your café is quiet today</strong>
              <span>Study new recipes to get guests tomorrow.</span>
            </>
          )}
        </span>
        <Chevron />
      </button>

      {recipes.length > 0 && (
        <button type="button" className="big-card recipe-card-link" onClick={onOpenRecipes}>
          <span className="big-card-art recipe-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="5" y="3" width="14" height="18" rx="3" />
              <path d="M9 8h6M9 12h6M9 16h4" />
            </svg>
          </span>
          <span className="big-card-text">
            <strong>
              {recipes.length} new {recipes.length === 1 ? 'recipe' : 'recipes'} from {recipeFromLabel}
            </strong>
            <span>{recipes.slice(0, 3).map((w) => w.word).join(' · ')}</span>
          </span>
          <Chevron />
        </button>
      )}

      <button type="button" className="link-btn" onClick={onOpenBook}>
        Open your recipe book · {menu.length} {menu.length === 1 ? 'word' : 'words'}
      </button>

      {otherUids.length > 0 && (
        <section className="stack" aria-label={`${othersLabel} words today`}>
          <h2 className="h2">{othersLabel} words today</h2>
          {others.length === 0 ? (
            <p className="empty">No words yet today. They’ll show up here.</p>
          ) : (
            others.map((w) => (
              <WordCard
                key={w.id}
                w={w}
                srcLabel={w.src ? `${nameOf(members, w.by)} found it in ${w.src}` : `From ${nameOf(members, w.by)}`}
              />
            ))
          )}
        </section>
      )}
    </div>
  );
}

function Chevron() {
  return (
    <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
