// The two upgrade buttons under the choices: Hint jar and Try again.
export type JarState = 'locked' | 'ready' | 'used';
export type RetryState = 'locked' | 'ready' | 'used';

interface Props {
  jar: JarState;
  retry: RetryState;
  /** The answer is locked in, so the jar can't help any more. */
  disabled?: boolean;
  onJar: () => void;
  onOpenUpgrades: () => void;
}

export function CafeHelpers({ jar, retry, disabled, onJar, onOpenUpgrades }: Props) {
  return (
    <div className="cafe-helpers">
      {jar === 'locked' ? (
        <button type="button" className="helper locked" onClick={onOpenUpgrades}>
          Hint jar · locked
        </button>
      ) : (
        <button type="button" className="helper jar" onClick={onJar} disabled={disabled || jar === 'used'}>
          {jar === 'ready' ? 'Hint jar · 1 left' : 'Hint jar · used today'}
        </button>
      )}
      {retry === 'locked' ? (
        <button type="button" className="helper locked" onClick={onOpenUpgrades}>
          Try again · locked
        </button>
      ) : (
        <span className={`helper retry${retry === 'used' ? ' used' : ''}`}>
          {retry === 'ready' ? 'Try again · 1 left' : 'Try again · used today'}
        </span>
      )}
    </div>
  );
}
