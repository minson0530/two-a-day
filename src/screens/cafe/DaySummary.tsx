// After the last guest: who came, which words, and what you earned.
import { Character } from '../../art/Character';
import { guestCharacterProps } from '../../art/look';
import { COINS } from '../../game/config';
import type { CircleData } from '../../hooks/useCircleData';
import { Hearts } from './ServeFeedback';
import { affinityOf, guestTitle, type Seat } from './context';

export function DaySummary({ seats, data }: { seats: Seat[]; data: CircleData }) {
  const right = seats.filter((s) => s.served).length;
  const all = right === seats.length;
  const coins = right * COINS.rightAnswer + (all ? COINS.allGuestsServedBonus : 0);
  return (
    <section className="stack-sm" aria-label="Today’s guests">
      <div className="order-bubble">
        <p className="order-text">
          {all ? 'Everyone got just what they wanted!' : 'That’s everyone for today.'} You earned <b>{coins} coins</b>. See you
          tomorrow!
        </p>
      </div>
      <ul className="summary-list">
        {seats.map((s) => (
          <li key={s.index} className="card summary-row">
            <span className="summary-face">
              <Character {...guestCharacterProps(s.guest)} crop="head" size={44} />
            </span>
            <span className="grow stack-xs">
              <span className="summary-word">
                <b>{s.word.word}</b>
                <span className={s.served ? 'mark right' : 'mark wrong'}>{s.served ? 'Right' : 'Review soon'}</span>
              </span>
              <Hearts name={guestTitle(s.guest)} affinity={affinityOf(data, s.guest.id)} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
