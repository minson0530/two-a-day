// Wires the Me screen to Firestore.
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { saveCharacter } from '../../lib/db';
import { friendlyError } from '../../lib/errors';
import type { Circle } from '../../lib/types';
import { MeScreen } from './MeScreen';

export function MeTab({ circle, uid, data }: { circle: Circle; uid: string; data: CircleData }) {
  return (
    <MeScreen
      name={nameOf(data.members, uid)}
      data={data}
      onSave={async (change) => {
        try {
          await saveCharacter(circle.id, uid, change);
        } catch (err) {
          throw new Error(friendlyError(err, 'We couldn’t save that. Please try again.'));
        }
      }}
    />
  );
}
