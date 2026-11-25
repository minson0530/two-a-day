import { useState } from 'react';
import type { User } from 'firebase/auth';
import { TabBar, type Tab } from './TabBar';
import { UserMenu } from './UserMenu';

export function AppShell({ user, profileError }: { user: User; profileError?: string }) {
  const [tab, setTab] = useState<Tab>('today');

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner row">
          <span className="brand">Two a Day</span>
          <span className="spacer" />
          <UserMenu user={user} />
        </div>
      </header>
      <TabBar tab={tab} onChange={setTab} />
      <main className="page stack">
        {profileError && <p className="error">{profileError}</p>}
        <div className="empty">Coming soon: {tab}.</div>
      </main>
    </>
  );
}
