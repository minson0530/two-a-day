// Wires the street screen to Firestore.
import { sendNudge } from '../../lib/db';
import type { CircleData } from '../../hooks/useCircleData';
import type { Circle } from '../../lib/types';
import { StreetScreen } from './StreetScreen';

interface Props {
  circle: Circle;
  uid: string;
  today: string;
  data: CircleData;
  onOpenMyCafe: () => void;
}

export function StreetTab({ circle, uid, today, data, onOpenMyCafe }: Props) {
  return (
    <StreetScreen
      circle={circle}
      uid={uid}
      today={today}
      data={data}
      onNudge={(to) => sendNudge(circle.id, uid, to, today)}
      onOpenMyCafe={onOpenMyCafe}
    />
  );
}
