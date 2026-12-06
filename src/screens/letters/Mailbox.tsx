// The mailbox: letters from guests, newest first (design 9-mailbox).
import { GuideLink } from '../guide/GuideLink';
import { Character } from '../../art/Character';
import { guestCharacterProps } from '../../art/look';
import { getGuest } from '../../content/catalog';
import { stage } from '../../game/affinity';
import { STAGE_LABEL } from '../../game/guestbook';
import type { LetterDoc } from '../../game/letters';
import type { CircleData } from '../../hooks/useCircleData';
import { letterDate, letterLines, letterPreview, sortLetters } from './format';

interface Props {
  name: string;
  today: string;
  data: CircleData;
  onOpen: (l: LetterDoc) => void;
  onBack: () => void;
}

export function Mailbox({ name, today, data, onOpen, onBack }: Props) {
  const letters = sortLetters(data.letters);
  const unread = letters.filter((l) => !l.read).length;
  const affinityOf = (guestId: string) => data.guests.find((g) => g.guestId === guestId)?.affinity ?? 0;

  return (
    <div className="stack mailbox">
      <header className="guests-head">
        <BackButton label="Back to your café" onClick={onBack} />
        <div className="grow">
          <h1 className="h1">Mailbox</h1>
          <p className="sub">
            {unread === 0 ? 'All read' : unread === 1 ? '1 new letter' : `${unread} new letters`}
          </p>
        </div>
        <MailboxArt />
      </header>

      {letters.length === 0 ? (
        <p className="empty">No letters yet. Guests start writing once you’re good friends (50%).</p>
      ) : (
        <ul className="letter-list">
          {letters.map((l) => {
            const guest = getGuest(l.guestId);
            if (!guest) return null;
            const preview = letterPreview(letterLines(l, data.words, name, guest.name));
            return (
              <li key={l.letterId}>
                <button
                  type="button"
                  className={`letter-row${l.read ? '' : ' unread'}`}
                  onClick={() => onOpen(l)}
                  aria-label={`${l.read ? '' : 'New: '}letter from ${guest.name}, ${letterDate(l.day, today)}`}
                >
                  <span className="letter-dot" aria-hidden="true" />
                  <span className="letter-face" aria-hidden="true">
                    <Character {...guestCharacterProps(guest)} crop="head" size={52} />
                  </span>
                  <span className="letter-row-text">
                    <span className="letter-row-top">
                      <span className="letter-from">{guest.name}</span>
                      <span className="letter-date">{letterDate(l.day, today)}</span>
                    </span>
                    <span className="letter-preview">{preview}</span>
                    <span className="letter-stage">{STAGE_LABEL[stage(affinityOf(guest.id))]}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="muted center small">Guests write to you at 50% affinity, then about once a week. Their letters use words you learned.</p>
      <p className="center">
        <GuideLink to="letters" />
      </p>
    </div>
  );
}

export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="back-btn" onClick={onClick} aria-label={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function MailboxArt() {
  return (
    <svg className="mailbox-art" viewBox="0 0 48 48" aria-hidden="true">
      <rect x={30} y={4} width={3} height={18} fill="#8A5A3C" />
      <rect x={33} y={4} width={9} height={6} fill="#F6B93B" />
      <rect x={21} y={30} width={5} height={16} fill="#8A5A3C" />
      <path d="M12 14 h22 a8 8 0 0 1 8 8 v10 H4 V22 a8 8 0 0 1 8 -8Z" fill="#FF7A59" />
      <path d="M12 14 a8 8 0 0 1 8 8 v10 H4 V22 a8 8 0 0 1 8 -8Z" fill="#E0613F" />
      <rect x={24} y={20} width={12} height={2.5} rx={1.25} fill="#FFE3DA" />
    </svg>
  );
}
