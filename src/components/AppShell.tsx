import { useState } from 'react';
import type { User } from 'firebase/auth';
import { useCircles } from '../hooks/useCircles';
import { CircleHeader } from './CircleHeader';
import { CircleSetup } from './CircleSetup';
import { CircleSwitcher } from './CircleSwitcher';
import { TabBar, type Tab } from './TabBar';
import { UserMenu } from './UserMenu';

export function AppShell({ user, profileError }: { user: User; profileError?: string }) {
  const [tab, setTab] = useState<Tab>('today');
  const [adding, setAdding] = useState(false);
  const circles = useCircles(user.uid);
  const { current } = circles;

  const handleAdded = (id: string) => {
    circles.select(id);
    setAdding(false);
  };

  let body;
  if (circles.status === 'loading') {
    body = (
      <p className="muted" aria-busy="true">
        Loading your circles…
      </p>
    );
  } else if (circles.status === 'error') {
    body = (
      <p className="error" role="alert">
        {circles.error}
      </p>
    );
  } else if (!current || adding) {
    body = (
      <CircleSetup
        uid={user.uid}
        onDone={handleAdded}
        onCancel={current ? () => setAdding(false) : undefined}
      />
    );
  } else {
    body = (
      <>
        <CircleHeader circle={current} uid={user.uid} />
        <div className="empty">Coming soon: {tab}.</div>
      </>
    );
  }

  const showCircleUi = circles.status === 'ready' && current && !adding;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner row">
          {showCircleUi ? (
            <CircleSwitcher
              circles={circles.circles}
              currentId={current.id}
              onSelect={circles.select}
              onAdd={() => setAdding(true)}
            />
          ) : (
            <span className="brand">Two a Day</span>
          )}
          <span className="spacer" />
          <UserMenu user={user} />
        </div>
      </header>
      {showCircleUi && <TabBar tab={tab} onChange={setTab} />}
      <main className="page stack">
        {profileError && <p className="error">{profileError}</p>}
        {body}
      </main>
    </>
  );
}
