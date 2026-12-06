// A one-time "New here?" card on Today that points to the rule book.
import { useState } from 'react';
import { useGuide } from './GuideLink';

const KEY = 'twoaday.welcomeDismissed';

function dismissed(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function WelcomeCard() {
  const open = useGuide();
  const [hidden, setHidden] = useState(dismissed);
  if (hidden) return null;
  const hide = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      // private mode: it just shows again next time
    }
    setHidden(true);
  };
  return (
    <section className="card welcome-card">
      <div className="grow">
        <h2 className="card-title">New here?</h2>
        <p>See how words, guests, friends and coins all fit together.</p>
      </div>
      <div className="row">
        <button
          type="button"
          className="btn btn-primary btn-small"
          onClick={() => {
            hide();
            open();
          }}
        >
          How to play
        </button>
        <button type="button" className="link-btn" onClick={hide}>
          Not now
        </button>
      </div>
    </section>
  );
}
