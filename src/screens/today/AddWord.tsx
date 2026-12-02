// The "Word N" card: type a word, look it up, pick senses (or write your own),
// add the optional Korean meaning and source, and save.
import { useState, type FormEvent } from 'react';
import { LookupError, WordNotFoundError, lookup, type Entry } from '../../lib/dictionary';
import type { Sense } from '../../lib/types';
import { PlayButton } from '../../components/ui';
import { COINS } from '../../game/config';

export interface WordDraft {
  word: string;
  ipa?: string;
  audio?: string;
  senses: Sense[];
  ko?: string;
  src?: string;
  source: Entry['source'];
}

interface Props {
  slot: number;
  /** Why this word can't be saved (limits, repeats), or null. */
  problem: (word: string, senseCount: number) => string | null;
  onSave: (draft: WordDraft) => Promise<void>;
  /** For the dev preview: start with these results showing. */
  initial?: { query: string; entries: Entry[] };
}

type Phase =
  | { kind: 'idle' }
  | { kind: 'looking' }
  | { kind: 'results'; entries: Entry[] }
  | { kind: 'not-found'; suggestions: string[] }
  | { kind: 'error'; message: string };

const POS_OPTIONS = ['noun', 'verb', 'adjective', 'adverb', 'phrase'];

export function AddWord({ slot, problem, onSave, initial }: Props) {
  const [q, setQ] = useState(initial?.query ?? '');
  const [phase, setPhase] = useState<Phase>(initial ? { kind: 'results', entries: initial.entries } : { kind: 'idle' });
  const [picked, setPicked] = useState<Set<string>>(() => new Set(initial ? ['0-0'] : []));
  const [manual, setManual] = useState(false);
  const [own, setOwn] = useState<Sense>({ pos: 'noun', def: '', ex: [] });
  const [ownEx, setOwnEx] = useState('');
  const [ko, setKo] = useState('');
  const [src, setSrc] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  const reset = () => {
    setQ('');
    setPhase({ kind: 'idle' });
    setPicked(new Set());
    setManual(false);
    setOwn({ pos: 'noun', def: '', ex: [] });
    setOwnEx('');
    setKo('');
    setSrc('');
    setSaveError(undefined);
  };

  async function runLookup(word: string) {
    const w = word.trim();
    if (!w) return;
    setQ(w);
    setPhase({ kind: 'looking' });
    setManual(false);
    setSaveError(undefined);
    try {
      const entries = await lookup(w);
      setPhase({ kind: 'results', entries });
      setPicked(new Set(['0-0'])); // first sense checked by default
    } catch (err) {
      if (err instanceof WordNotFoundError) setPhase({ kind: 'not-found', suggestions: err.suggestions });
      else if (err instanceof LookupError) setPhase({ kind: 'error', message: err.message });
      else setPhase({ kind: 'error', message: 'Something went wrong. Please try again.' });
    }
  }

  const entries = phase.kind === 'results' ? phase.entries : [];
  const chosen: Sense[] = manual
    ? own.def.trim()
      ? [{ pos: own.pos, def: own.def.trim(), ex: ownEx.trim() ? [ownEx.trim()] : [] }]
      : []
    : entries.flatMap((e, i) => e.senses.filter((_, j) => picked.has(`${i}-${j}`)));

  async function save() {
    const first = entries.find((e) => e.senses.length) ?? entries[0];
    const word = manual ? q.trim() : first?.headword || q.trim();
    const why = problem(word, chosen.length);
    if (why) {
      setSaveError(why);
      return;
    }
    setSaving(true);
    setSaveError(undefined);
    try {
      const withSound = entries.find((e) => e.audio);
      await onSave({
        word,
        ipa: manual ? undefined : (first?.ipa ?? entries.find((e) => e.ipa)?.ipa),
        audio: manual ? undefined : withSound?.audio,
        senses: chosen,
        ko: ko.trim() || undefined,
        src: src.trim() || undefined,
        source: manual ? 'manual' : (first?.source ?? 'manual'),
      });
      reset();
    } catch (err) {
      setSaveError(err instanceof Error && err.message ? err.message : 'We couldn’t save your word. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const toggle = (key: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runLookup(q);
  };

  const open = phase.kind !== 'idle';

  return (
    <section className={`add-word${open ? ' open' : ''}`} aria-label={`Word ${slot}`}>
      <h2 className="card-title">Word {slot}</h2>
      <form className="lookup-row" onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor={`word-${slot}`}>
          Word
        </label>
        <input
          id={`word-${slot}`}
          className="input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="A word you found today"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
        />
        <button className="btn btn-primary" disabled={!q.trim() || phase.kind === 'looking'}>
          {phase.kind === 'looking' ? 'Looking…' : 'Look up'}
        </button>
      </form>

      {phase.kind === 'error' && (
        <p className="error" role="alert">
          {phase.message}
        </p>
      )}

      {phase.kind === 'not-found' && (
        <div className="stack-sm">
          <p className="notice">We couldn’t find “{q}”.{phase.suggestions.length ? ' Did you mean…' : ''}</p>
          {phase.suggestions.length > 0 && (
            <div className="chips wrap">
              {phase.suggestions.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => runLookup(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
          {!manual && (
            <button type="button" className="btn btn-small" onClick={() => setManual(true)}>
              Write my own
            </button>
          )}
        </div>
      )}

      {phase.kind === 'results' && !manual && (
        <div className="stack-sm">
          {entries.map((e, i) => (
            <div key={i} className="entry">
              <div className="word-title">
                <span className="entry-head">{e.headword}</span>
                <PlayButton src={e.audio} word={e.headword} />
                {e.ipa && <span className="word-meta">/{e.ipa.replace(/^\/|\/$/g, '')}/</span>}
              </div>
              {e.senses.map((s, j) => {
                const key = `${i}-${j}`;
                const showPos = j === 0 || e.senses[j - 1]?.pos !== s.pos;
                return (
                  <div key={key}>
                    {showPos && <p className="pos-label">{s.pos}</p>}
                    <label className={`sense-pick${picked.has(key) ? ' on' : ''}`}>
                      <input type="checkbox" checked={picked.has(key)} onChange={() => toggle(key)} />
                      <span>
                        <span className="def">{s.def}</span>
                        {s.ex.slice(0, 2).map((ex, k) => (
                          <span key={k} className="example">
                            “{ex}”
                          </span>
                        ))}
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
          ))}
          <button type="button" className="btn btn-small" onClick={() => setManual(true)}>
            None of these? Write my own
          </button>
        </div>
      )}

      {manual && (
        <div className="stack-sm">
          <div className="field">
            <label htmlFor={`own-def-${slot}`}>My meaning</label>
            <textarea
              id={`own-def-${slot}`}
              className="input textarea"
              rows={2}
              value={own.def}
              onChange={(e) => setOwn({ ...own, def: e.target.value })}
              placeholder="What does it mean?"
            />
          </div>
          <div className="row-2">
            <div className="field">
              <label htmlFor={`own-pos-${slot}`}>Type of word</label>
              <select
                id={`own-pos-${slot}`}
                className="select"
                value={own.pos}
                onChange={(e) => setOwn({ ...own, pos: e.target.value })}
              >
                {POS_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="field grow">
              <label htmlFor={`own-ex-${slot}`}>Example (optional)</label>
              <input
                id={`own-ex-${slot}`}
                className="input"
                value={ownEx}
                onChange={(e) => setOwnEx(e.target.value)}
                placeholder="A sentence with the word"
              />
            </div>
          </div>
          {entries.length > 0 && (
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setManual(false)}>
              Back to the dictionary
            </button>
          )}
        </div>
      )}

      {(phase.kind === 'results' || manual) && (
        <div className="stack-sm">
          <div className="row-2">
            <div className="field">
              <label htmlFor={`ko-${slot}`}>Korean meaning (optional)</label>
              <input
                id={`ko-${slot}`}
                className="input ko"
                lang="ko"
                value={ko}
                onChange={(e) => setKo(e.target.value)}
                placeholder="어디에나 있는"
              />
            </div>
            <div className="field">
              <label htmlFor={`src-${slot}`}>Where did you find it? (optional)</label>
              <input
                id={`src-${slot}`}
                className="input"
                value={src}
                onChange={(e) => setSrc(e.target.value)}
                placeholder="A podcast, an article…"
              />
            </div>
          </div>
          {saveError && (
            <p className="error" role="alert">
              {saveError}
            </p>
          )}
          <div className="row">
            <button type="button" className="btn btn-primary grow" onClick={save} disabled={saving || chosen.length === 0}>
              {saving ? 'Saving…' : `Save · +${COINS.wordPosted} coins`}
            </button>
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={saving}>
              Cancel
            </button>
          </div>
          {chosen.length === 0 && <p className="muted small">{manual ? 'Write a meaning to save.' : 'Tick at least one meaning to save.'}</p>}
        </div>
      )}
    </section>
  );
}
