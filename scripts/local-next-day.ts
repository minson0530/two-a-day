// Local test mode only: make "tomorrow" arrive now. Moves every date in the
// emulator's data back one day (words, studied days, answers, guest visits,
// café days, streaks), so yesterday's words show up in today's café.
//
//   npm run emulators        (terminal 1, keep it running)
//   npm run dev:local        (terminal 2)
//   npm run local:next-day   (any time you want the next day)
//
// It talks only to the emulator (project demo-two-a-day); it can't reach the
// real project. Run it again to skip ahead more days.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getDocs, writeBatch, type DocumentData, type Firestore } from 'firebase/firestore';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ID_DAY = /^(.*__)(\d{4}-\d{2}-\d{2})$/;
const SUBCOLLECTIONS = ['words', 'menu', 'players', 'answers', 'guests', 'days', 'unique'];

function dayBefore(day: string): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d - 1));
  return t.toISOString().slice(0, 10);
}

/** Copy of `v` with every YYYY-MM-DD string (also inside maps and lists) one day earlier. */
function shift(v: unknown): unknown {
  if (typeof v === 'string') return DAY.test(v) ? dayBefore(v) : v;
  if (Array.isArray(v)) return v.map(shift);
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shift(x)]));
  }
  return v; // Timestamps and other Firestore values stay as they are.
}

const env = await initializeTestEnvironment({
  projectId: 'demo-two-a-day',
  firestore: { host: '127.0.0.1', port: 8080 },
});

let moved = 0;
await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore() as unknown as Firestore;
  const circles = await getDocs(collection(db, 'circles'));
  for (const circle of circles.docs) {
    for (const name of SUBCOLLECTIONS) {
      const snap = await getDocs(collection(db, 'circles', circle.id, name));
      const batch = writeBatch(db);
      for (const d of snap.docs) {
        const data = shift(d.data()) as DocumentData;
        const m = ID_DAY.exec(d.id);
        if (m) {
          // Café days are keyed "<uid>__<day>": move the doc to its new id.
          batch.delete(d.ref);
          batch.set(doc(db, 'circles', circle.id, name, m[1] + dayBefore(m[2]!)), data);
        } else {
          batch.set(d.ref, data);
        }
        moved++;
      }
      await batch.commit();
    }
  }
  console.log(`Moved ${moved} docs in ${circles.size} circle(s) back one day. Reload the app: it's tomorrow.`);
});
await env.cleanup();
