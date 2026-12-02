import { useEffect, useState } from 'react';
import { watchCafeDay } from '../lib/db';
import { friendlyError } from '../lib/errors';
import type { CafeDay } from '../lib/types';

export type CafeDayState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; day: CafeDay | null };

/** Today's café day doc, live. `day` is null until the guest list is saved. */
export function useCafeDay(cid: string, uid: string, today: string): CafeDayState {
  const [state, setState] = useState<CafeDayState>({ status: 'loading' });
  useEffect(() => {
    setState({ status: 'loading' });
    return watchCafeDay(
      cid,
      uid,
      today,
      (day) => setState({ status: 'ready', day }),
      (err) => setState({ status: 'error', error: friendlyError(err, 'We couldn’t open your café. Please try again.') }),
    );
  }, [cid, uid, today]);
  return state;
}
