// After a serve: the tip, the guest's heart meter, and the Next button.
import type { ServeResult } from '../../game/cafe';

interface Props {
  turn: { ok: boolean; result: ServeResult };
  guestName: string;
  isLast: boolean;
  onNext: () => void;
}

export function ServeFeedback({ turn, guestName, isLast, onNext }: Props) {
  const { ok, result } = turn;
  return (
    <div className="stack-sm serve-feedback">
      {(result.tip > 0 || result.bonus > 0) && (
        <p className="toast" role="status">
          {result.tip > 0 && `+${result.tip} tip`}
          {result.tip > 0 && result.bonus > 0 && ' · '}
          {result.bonus > 0 && `+${result.bonus} bonus: everyone served right!`}
        </p>
      )}
      <Hearts name={guestName} affinity={result.affinity} />
      {result.unlocked && (
        <p className="notice unlock-note" role="status">
          You passed the Best friend test! {guestName} is your best friend now and can be played on the Me screen.
        </p>
      )}
      {!ok && <p className="muted center">This word will come back for review soon.</p>}
      <button type="button" className="btn btn-primary btn-block" onClick={onNext} autoFocus>
        {isLast ? 'Finish' : 'Next guest'}
      </button>
    </div>
  );
}

export function Hearts({ name, affinity }: { name: string; affinity: number }) {
  const pct = Math.round(affinity);
  return (
    <div className="hearts" aria-label={`${name}: ${pct}% friendship`}>
      <span className="hearts-label">♥ {name}</span>
      <span className="hearts-bar">
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="hearts-pct">{pct}%</span>
    </div>
  );
}
