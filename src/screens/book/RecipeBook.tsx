// Recipe book (My words): every word on the user's menu, with search,
// filters and a Practice button (SPEC 1c).
import { useState } from 'react';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { Character } from '../../art/Character';
import { playerCharacterProps } from '../../art/look';
import { bookEntries, filterBook, type BookEntry, type BookFilter } from '../../game/today';
import { BackHeader, Chips, LevelDots, Tag } from '../../components/ui';

interface Props {
  data: CircleData;
  uid: string;
  onBack: () => void;
  onPractice: (entries: BookEntry[]) => void;
  /** Start with this search (from "Open in recipe book" on a letter). */
  initialQuery?: string;
}

export function RecipeBook({ data, uid, onBack, onPractice, initialQuery }: Props) {
  const [filterId, setFilterId] = useState<string>('all');
  const [q, setQ] = useState(initialQuery ?? '');

  const all = bookEntries(data.words, data.menu, data.answers);
  const mastered = all.filter((e) => e.mastered).length;

  const memberChips = data.members.map((m) => ({
    id: `member:${m.uid}`,
    label: m.uid === uid ? 'Mine' : `From ${m.shortName}`,
  }));
  const filter: BookFilter = filterId.startsWith('member:')
    ? { member: filterId.slice(7) }
    : (filterId as Exclude<BookFilter, { member: string }>);
  const shown = filterBook(all, filter, q);

  return (
    <div className="stack book">
      <BackHeader
        title="Recipe book"
        sub={`${all.length} ${all.length === 1 ? 'word' : 'words'} on your menu`}
        onBack={onBack}
      />

      <div className="row-2">
        <div className="stat stat-gold">
          <span>Mastered</span>
          <strong>{mastered}</strong>
        </div>
        <div className="stat stat-mint">
          <span>Learning</span>
          <strong>{all.length - mastered}</strong>
        </div>
      </div>

      <label className="visually-hidden" htmlFor="book-search">
        Search your words
      </label>
      <input
        id="book-search"
        className="input"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search your words"
        autoComplete="off"
      />

      <Chips
        label="Filter"
        value={filterId}
        onChange={setFilterId}
        options={[
          { id: 'all', label: 'All' },
          { id: 'learning', label: 'Learning' },
          { id: 'mastered', label: 'Mastered' },
          { id: 'missed', label: 'Missed' },
          ...memberChips,
        ]}
      />

      {all.length === 0 ? (
        <p className="empty">
          Your menu is empty. Post a word or study a new recipe, and it will show up here.
        </p>
      ) : shown.length === 0 ? (
        <p className="empty">No words match. Try another search or filter.</p>
      ) : (
        <ul className="book-list">
          {shown.map((e) => (
            <li key={e.word.id} className="book-row">
              <span className="book-avatar">
                <Character {...playerCharacterProps(data.players[e.word.by] ?? {})} crop="head" size={44} />
              </span>
              <span className="book-text">
                <strong>{e.word.word}</strong>
                <span>
                  {e.word.senses[0]?.pos || 'word'} · from {e.word.by === uid ? 'you' : nameOf(data.members, e.word.by)}
                </span>
              </span>
              <span className="book-level">
                {e.mastered && <Tag tone="gold">Mastered</Tag>}
                <LevelDots level={e.level} mastered={e.mastered} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {shown.length > 0 && (
        <div className="sticky-action">
          <button type="button" className="btn btn-mint btn-block btn-big" onClick={() => onPractice(shown)}>
            Practice these words
          </button>
        </div>
      )}
    </div>
  );
}
