import { useEffect, useState } from 'react';
import { watchUniqueOwners } from '../lib/db';

/** One of a kind owners in the circle (itemId → uid), live. Empty while loading or on error. */
export function useUniqueOwners(cid: string): Record<string, string> {
  const [owners, setOwners] = useState<Record<string, string>>({});
  useEffect(() => watchUniqueOwners(cid, setOwners, () => setOwners({})), [cid]);
  return owners;
}
