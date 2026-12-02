import { CoinPill } from '../components/ui';

const COPY: Record<string, { title: string; text: string }> = {
  cafe: { title: 'My café', text: 'Guests will order your words here. Coming soon!' },
  shop: { title: 'Today’s shop', text: 'Buy furniture and clothes with your coins. Coming soon!' },
  me: { title: 'Me', text: 'Dress up your barista. Coming soon!' },
  street: { title: 'Café street', text: 'See everyone’s cafés side by side. Coming soon!' },
};

export function ComingSoon({ tab, coins }: { tab: string; coins: number }) {
  const c = COPY[tab] ?? { title: 'Coming soon', text: 'This part is being built.' };
  return (
    <div className="stack">
      <header className="today-head">
        <div className="today-head-text">
          <h1 className="h1">{c.title}</h1>
        </div>
        <div className="pills">
          <CoinPill coins={coins} />
        </div>
      </header>
      <p className="empty">{c.text}</p>
    </div>
  );
}
