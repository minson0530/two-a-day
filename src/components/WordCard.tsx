import type { ReactNode } from 'react';
import type { Sense } from '../lib/types';
import { PlayButton, Tag } from './ui';

export interface WordView {
  word: string;
  ipa?: string;
  audio?: string;
  senses: Sense[];
  ko?: string;
  src?: string;
}

/** Senses grouped by part of speech, keeping their order. */
function partsOfSpeech(senses: Sense[]): string {
  return [...new Set(senses.map((s) => s.pos).filter(Boolean))].join(', ');
}

export function WordHead({ w }: { w: WordView }) {
  const pos = partsOfSpeech(w.senses);
  return (
    <>
      <div className="word-title">
        <h3 className="headword">{w.word}</h3>
        <PlayButton src={w.audio} word={w.word} />
      </div>
      {(w.ipa || pos) && (
        <p className="word-meta">
          {w.ipa && <span>/{w.ipa.replace(/^\/|\/$/g, '')}/</span>}
          {w.ipa && pos && ' · '}
          {pos}
        </p>
      )}
    </>
  );
}

export function SenseList({ senses, numbered }: { senses: Sense[]; numbered?: boolean }) {
  const showNumbers = numbered ?? senses.length > 1;
  return (
    <ol className="senses">
      {senses.map((s, i) => (
        <li key={i}>
          <p className="def">
            {showNumbers && <span className="num">{i + 1}.</span>}
            {s.def}
          </p>
          {s.ex.slice(0, 2).map((ex, j) => (
            <p key={j} className="example">
              “{ex}”
            </p>
          ))}
        </li>
      ))}
    </ol>
  );
}

export function WordTags({ ko, srcLabel }: { ko?: string; srcLabel?: string }) {
  if (!ko && !srcLabel) return null;
  return (
    <div className="tags">
      {ko && (
        <Tag tone="ko">
          <span lang="ko">{ko}</span>
        </Tag>
      )}
      {srcLabel && <Tag tone="src">{srcLabel}</Tag>}
    </div>
  );
}

/** A word card like the mockups: headword, sound, IPA · pos, senses, tags. */
export function WordCard({
  w,
  srcLabel,
  badge,
  className = '',
  children,
}: {
  w: WordView;
  srcLabel?: string;
  badge?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <article className={`card word-card ${className}`}>
      {badge && <span className="card-badge">{badge}</span>}
      <WordHead w={w} />
      <SenseList senses={w.senses} />
      <WordTags ko={w.ko} srcLabel={srcLabel ?? (w.src ? `Found in: ${w.src}` : undefined)} />
      {children}
    </article>
  );
}
