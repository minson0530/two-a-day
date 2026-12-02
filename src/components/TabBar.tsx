export type Tab = 'today' | 'cafe' | 'shop' | 'me' | 'street';

const TABS: { id: Tab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'cafe', label: 'Café' },
  { id: 'shop', label: 'Shop' },
  { id: 'me', label: 'Me' },
  { id: 'street', label: 'Street' },
];

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="tabbar" aria-label="Sections">
      <div className="tabbar-inner" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className="tab"
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
