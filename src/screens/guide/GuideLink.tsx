// "How it works" links: any screen can open the rule book at a section.
import { createContext, useContext } from 'react';
import type { GuideId } from './sections';

/** Opens the rule book. Outside the app (the dev preview) it does nothing. */
export const GuideContext = createContext<(section?: GuideId) => void>(() => {});

export function useGuide() {
  return useContext(GuideContext);
}

export function GuideLink({ to, label = 'How it works' }: { to: GuideId; label?: string }) {
  const open = useGuide();
  return (
    <button type="button" className="link-btn guide-link" onClick={() => open(to)}>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7.6 7.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="10" cy="14.6" r="1.1" fill="currentColor" />
      </svg>
      {label}
    </button>
  );
}
