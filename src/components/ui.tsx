// Small shared pieces from the mockups.
import { useRef, useState, type ReactNode } from 'react';
import { Character } from '../art/Character';
import { playerCharacterProps } from '../art/look';
import type { Player } from '../lib/types';

export function CoinPill({ coins }: { coins: number }) {
  return (
    <span className="pill" aria-label={`${coins} coins`}>
      <span className="coin" aria-hidden="true">C</span>
      {coins}
    </span>
  );
}

export function StreakPill({ days }: { days: number }) {
  return (
    <span className="pill" aria-label={`${days} day streak`}>
      <svg className="flame" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9Z" fill="#FF7A59" />
      </svg>
      {days}
    </span>
  );
}

export function Tag({ tone, children }: { tone: 'ko' | 'src' | 'mint' | 'gold' | 'coral'; children: ReactNode }) {
  return <span className={`tag tag-${tone}${tone === 'ko' ? ' ko' : ''}`}>{children}</span>;
}

/** ▶ button that plays a pronunciation. Renders nothing without audio. */
export function PlayButton({ src, word }: { src?: string; word: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [failed, setFailed] = useState(false);
  if (!src) return null;
  const play = () => {
    audio.current ??= new Audio(src);
    audio.current.currentTime = 0;
    audio.current.play().then(
      () => setFailed(false),
      () => setFailed(true),
    );
  };
  return (
    <button
      type="button"
      className="play-btn"
      onClick={play}
      aria-label={failed ? `Sound didn’t play. Try again: ${word}` : `Play “${word}”`}
      title={failed ? 'Sound didn’t play. Tap to try again.' : undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />
      </svg>
    </button>
  );
}

export function LevelDots({ level, mastered }: { level: number; mastered: boolean }) {
  const filled = mastered ? 5 : Math.max(1, Math.min(5, level));
  return (
    <span className="dots" aria-label={mastered ? 'Mastered' : `Level ${filled} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < filled ? 'dot on' : 'dot'} />
      ))}
    </span>
  );
}

export function BackHeader({
  title,
  sub,
  onBack,
  right,
}: {
  title: string;
  sub?: ReactNode;
  onBack: () => void;
  right?: ReactNode;
}) {
  return (
    <header className="screen-head">
      <button type="button" className="back-btn" onClick={onBack} aria-label="Back">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="screen-head-text">
        <h1 className="h1">{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {right}
    </header>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="chips" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          className={value === o.id ? 'chip on' : 'chip'}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PlayerAvatar({ player, size = 56 }: { player: Player; size?: number }) {
  return (
    <span className="player-avatar" style={{ width: size, height: size }}>
      <Character {...playerCharacterProps(player)} crop="head" size={size - 8} />
    </span>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <p className="muted loading" aria-busy="true">
      {label}
    </p>
  );
}
