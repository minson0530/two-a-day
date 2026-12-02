import { useEffect, useState } from 'react';
import { localDay } from '../lib/day';

/** Today's local date (YYYY-MM-DD), updated after midnight and when the app comes back. */
export function useToday(): string {
  const [day, setDay] = useState(() => localDay());
  useEffect(() => {
    const check = () => setDay(localDay());
    const t = setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return day;
}
