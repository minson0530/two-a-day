// Wires the shop to Firestore.
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { useUniqueOwners } from '../../hooks/useUniqueOwners';
import { buyItem, TakenError } from '../../lib/db';
import { friendlyError } from '../../lib/errors';
import type { Circle } from '../../lib/types';
import { ShopScreen } from './ShopScreen';

export function ShopTab({ circle, uid, today, data }: { circle: Circle; uid: string; today: string; data: CircleData }) {
  const uniqueOwners = useUniqueOwners(circle.id);
  return (
    <ShopScreen
      cid={circle.id}
      uid={uid}
      today={today}
      data={data}
      uniqueOwners={uniqueOwners}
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
