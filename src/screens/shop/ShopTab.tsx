// Wires the shop to Firestore.
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { useUniqueOwners } from '../../hooks/useUniqueOwners';
import { buyItem, TakenError } from '../../lib/db';
import { friendlyError } from '../../lib/errors';
import type { Circle } from '../../lib/types';
import { useState } from 'react';
import { claimSet } from '../../lib/db';
import { ShopScreen } from './ShopScreen';
import { SetsScreen } from './SetsScreen';

export function ShopTab({ circle, uid, today, data }: { circle: Circle; uid: string; today: string; data: CircleData }) {
  const uniqueOwners = useUniqueOwners(circle.id);
  const [sets, setSets] = useState(false);
  const [theme, setTheme] = useState<string>();
  if (sets) {
    return (
      <SetsScreen
        data={data}
        onBack={() => setSets(false)}
        onSeeItems={(t) => {
          setTheme(t);
          setSets(false);
        }}
        onClaim={(t) => claimSet(circle.id, uid, t)}
      />
    );
  }
  return (
    <ShopScreen
      cid={circle.id}
      uid={uid}
      today={today}
      data={data}
      uniqueOwners={uniqueOwners}
      onOpenSets={() => setSets(true)}
      theme={theme}
      onClearTheme={() => setTheme(undefined)}
      onBuy={async (item) => {
        try {
          return await buyItem(circle.id, uid, item);
        } catch (err) {
          if (err instanceof TakenError) throw new Error(`Sorry, ${nameOf(data.members, err.owner)} already has this one.`);
          throw new Error(friendlyError(err, 'We couldn’t buy that. Please try again.'));
        }
      }}
    />
  );
}
