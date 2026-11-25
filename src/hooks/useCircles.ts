import { useEffect, useMemo, useState } from 'react';
import { watchMyCircles } from '../lib/db';
import { friendlyError } from '../lib/errors';
import { pickCurrentCircle, readCurrentCircle, writeCurrentCircle } from '../lib/storage';
import type { Circle } from '../lib/types';

export interface CirclesState {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  circles: Circle[];
  current: Circle | null;
  select: (id: string) => void;
}

export function useCircles(uid: string): CirclesState {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [status, setStatus] = useState<CirclesState['status']>('loading');
  const [error, setError] = useState<string>();
  const [selected, setSelected] = useState<string | null>(() => readCurrentCircle());

  useEffect(() => {
    setStatus('loading');
    return watchMyCircles(
      uid,
      (list) => {
        setCircles(list.sort((a, b) => a.name.localeCompare(b.name)));
        setStatus('ready');
        setError(undefined);
      },
      (err) => {
        setError(friendlyError(err, 'We couldn’t load your circles.'));
        setStatus('error');
      },
    );
  }, [uid]);

  const current = useMemo(() => pickCurrentCircle(circles, selected), [circles, selected]);

  const select = (id: string) => {
    setSelected(id);
    writeCurrentCircle(id);
  };

  return { status, error, circles, current, select };
}
