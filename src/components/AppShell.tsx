import { useState } from 'react';
import type { User } from 'firebase/auth';
import { useCircles } from '../hooks/useCircles';
import { useCircleData } from '../hooks/useCircleData';
import { useToday } from '../hooks/useToday';
import { useLetterDelivery } from '../hooks/useLetterDelivery';
import type { Circle } from '../lib/types';
import { CircleSetup } from './CircleSetup';
import { CirclePanel } from './CirclePanel';
import { TabBar, type Tab } from './TabBar';
import type { TodayView } from '../screens/today/TodayScreen';
import { UserMenu } from './UserMenu';
import { Spinner } from './ui';
import { TodayTab } from '../screens/today/TodayTab';
import { CafeTab } from '../screens/cafe/CafeTab';
import { MeTab } from '../screens/me/MeTab';
import { ShopTab } from '../screens/shop/ShopTab';
import { StreetTab } from '../screens/street/StreetTab';
import { NudgeBanner } from './NudgeBanner';
import { GuideContext } from '../screens/guide/GuideLink';
import { GuideScreen } from '../screens/guide/GuideScreen';
import { WelcomeCard } from '../screens/guide/WelcomeCard';
import type { GuideId } from '../screens/guide/sections';

export function AppShell({ user, profileError }: { user: User; profileError?: string }) {
  const [adding, setAdding] = useState(false);
  const circles = useCircles(user.uid);
  const { current } = circles;

  if (circles.status !== 'ready' || !current || adding) {
    return (
      <>
        <header className="topbar">
          <div className="topbar-inner row">
            <span className="brand">Two a Day</span>
            <span className="spacer" />
            <UserMenu user={user} />
          </div>
        </header>
        <main className="page stack">
          {profileError && <p className="error">{profileError}</p>}
          {circles.status === 'loading' ? (
            <Spinner label="Loading your circles…" />
          ) : circles.status === 'error' ? (
            <p className="error" role="alert">
              {circles.error}
            </p>
          ) : (
            <CircleSetup
              uid={user.uid}
              onDone={(id) => {
                circles.select(id);
                setAdding(false);
              }}
              onCancel={current ? () => setAdding(false) : undefined}
            />
          )}
        </main>
      </>
    );
  }

  return (
    <CircleApp
      key={current.id}
      user={user}
      circle={current}
      circles={circles.circles}
      onSelect={circles.select}
      onAdd={() => setAdding(true)}
      profileError={profileError}
    />
  );
}

function CircleApp({
  user,
  circle,
  circles,
  onSelect,
  onAdd,
  profileError,
}: {
  user: User;
  circle: Circle;
  circles: Circle[];
  onSelect: (id: string) => void;
  onAdd: () => void;
  profileError?: string;
}) {
  const [tab, setTabState] = useState<Tab>('today');
  // Set when another tab sends you to a Today view (a letter's "Open in recipe book").
  const [todayView, setTodayView] = useState<TodayView>();
  // The rule book, open over the current tab: null when closed, else the section to show.
  const [guide, setGuide] = useState<{ section?: GuideId } | null>(null);
  const setTab = (t: Tab) => {
    setTodayView(undefined);
    setGuide(null);
    setTabState(t);
  };
  const [panel, setPanel] = useState(false);
  const data = useCircleData(circle, user.uid);
  const today = useToday();
  useLetterDelivery(circle.id, user.uid, today, data);

  let body;
  if (guide) body = <GuideScreen section={guide.section} onBack={() => setGuide(null)} />;
  else if (data.status === 'loading') body = <Spinner label="Opening your café…" />;
  else if (data.status === 'error') {
    body = (
      <p className="error" role="alert">
        {data.error}
      </p>
    );
  } else if (tab === 'today') {
    body = (
      <>
      <WelcomeCard />
      <TodayTab
        circle={circle}
        uid={user.uid}
        today={today}
        data={data}
        onOpenCircle={() => setPanel(true)}
        onOpenTab={setTab}
        initialView={todayView}
      />
      </>
    );
  } else if (tab === 'cafe') {
    body = (
      <CafeTab
        circle={circle}
        uid={user.uid}
        today={today}
        data={data}
        onGoToday={() => setTab('today')}
        onOpenInBook={(word) => {
          setTabState('today');
          setTodayView({ kind: 'book', q: word });
        }}
      />
    );
  } else if (tab === 'shop') {
    body = <ShopTab circle={circle} uid={user.uid} today={today} data={data} />;
  } else if (tab === 'me') {
    body = <MeTab circle={circle} uid={user.uid} data={data} />;
  } else {
    body = <StreetTab circle={circle} uid={user.uid} today={today} data={data} onOpenMyCafe={() => setTab('cafe')} />;
  }

  return (
    <GuideContext.Provider value={(section) => setGuide({ section })}>
      <main className="page stack">
        {profileError && <p className="error">{profileError}</p>}
        {data.status === 'ready' && (
          <NudgeBanner cid={circle.id} uid={user.uid} today={today} data={data} onPost={() => setTab('today')} />
        )}
        {body}
      </main>
      <TabBar tab={tab} onChange={setTab} dots={{ cafe: data.letters.some((l) => !l.read) }} />
      {panel && (
        <CirclePanel
          user={user}
          circles={circles}
          current={circle}
          onSelect={onSelect}
          onAdd={() => {
            setPanel(false);
            onAdd();
          }}
          onClose={() => setPanel(false)}
          onHowToPlay={() => {
            setPanel(false);
            setGuide({});
          }}
        />
      )}
    </GuideContext.Provider>
  );
}
