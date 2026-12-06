import type { ReactNode } from 'react';

export type Tab = 'today' | 'cafe' | 'shop' | 'me' | 'street';

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="tab-icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: 'today', label: 'Today', icon: icon(<><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></>) },
  { id: 'cafe', label: 'Café', icon: icon(<><path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z" /><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" /></>) },
  { id: 'shop', label: 'Shop', icon: icon(<><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>) },
  { id: 'me', label: 'Me', icon: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>) },
  { id: 'street', label: 'Street', icon: icon(<><path d="M3 20V10l5-5 5 5v10M13 20v-7l4-4 4 4v7M3 20h18" /></>) },
];

export function TabBar({ tab, onChange, dots }: { tab: Tab; onChange: (t: Tab) => void; dots?: Partial<Record<Tab, boolean>> }) {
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
            <span className="tab-icon-wrap">
              {t.icon}
              {dots?.[t.id] && <span className="tab-dot" aria-label="new" />}
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
