// "Next: a fountain · 86 / 120" with a progress bar.
import type { StreetProgress } from '../../game/street';

const DECOR_NAME: Record<string, string> = {
  lamp: 'a street lamp',
  bench: 'a bench',
  fountain: 'a fountain',
  bridge: 'a little bridge',
};

export function MilestoneCard({ bricks, progress }: { bricks: number; progress: StreetProgress }) {
  const { next } = progress;
  return (
    <section className="card street-next">
      <div className="street-next-head">
        <h2 className="card-title">{next ? `Next: ${DECOR_NAME[next.decor] ?? next.decor}` : 'Your street has it all!'}</h2>
        {next && (
          <span className="street-next-count">
            {bricks} / {next.at}
          </span>
        )}
      </div>
      {next && (
        <div
          className="street-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={next.at}
          aria-valuenow={bricks}
          aria-label={`${bricks} of ${next.at} bricks`}
        >
          <span style={{ width: `${Math.min(100, (bricks / next.at) * 100)}%` }} />
        </div>
      )}
      <p className="street-next-text">Every word anyone posts adds a brick. The street only grows.</p>
    </section>
  );
}
