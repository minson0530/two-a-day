// Dev-only: the real screens with sample data, to compare with design/.
// /preview?screen=today | lookup | done | recipes | book | practice
//   | cafe (&level=1-5, &test=1) | cafe-quiet | cafe-done | me | me-new | shop (&taken=1) | cafe-book
//   | street (&bricks=86, &members=2-6, &banner=1) | cafe-mail | cafe-letter | sets (&claimed=1) | guide (&section=friends) | welcome
import { useState } from 'react';
import type { CircleData } from '../hooks/useCircleData';
import { TodayScreen, type TodayView } from '../screens/today/TodayScreen';
import { TabBar } from '../components/TabBar';
import { CafeScreen } from '../screens/cafe/CafeScreen';
import { MeScreen } from '../screens/me/MeScreen';
import { ShopScreen } from '../screens/shop/ShopScreen';
import { GuestBook } from '../screens/guests/GuestBook';
import { StreetScreen } from '../screens/street/StreetScreen';
import { NudgeBanner } from '../components/NudgeBanner';
import { SetsScreen } from '../screens/shop/SetsScreen';
import { GuideScreen } from '../screens/guide/GuideScreen';
import { WelcomeCard } from '../screens/guide/WelcomeCard';
import type { GuideId } from '../screens/guide/sections';
import { Mailbox } from '../screens/letters/Mailbox';
import { LetterView } from '../screens/letters/LetterView';
import type { LetterDoc } from '../game/letters';
import { catalog } from '../content/catalog';
import { computeServe, seatsOf } from '../screens/cafe/context';
import { bookEntries } from '../game/today';
import { parseMw } from '../lib/dictionary';
import learnersSet from '../lib/__fixtures__/learners-set.json';
import type { Answer, CafeDay, Circle, MenuEntry, Nudge, Player, Word } from '../lib/types';

const TODAY = '2026-12-02';
const YESTERDAY = '2026-12-01';

let t = 1_000;
const w = (word: string, by: string, day: string, pos: string, def: string, ex: string, extra: Partial<Word> = {}): Word => ({
  id: word,
  word,
  senses: [{ pos, def, ex: [ex] }],
  by,
  day,
  at: ++t,
  source: 'mw-learners',
  audio: 'https://media.merriam-webster.com/audio/prons/en/us/mp3/u/ubiqui03.mp3',
  ...extra,
});

const WORDS: Word[] = [
  w('candid', 'sis', '2026-11-20', 'adjective', 'honest and direct', 'She gave a candid answer.'),
  w('resilient', 'sis', '2026-11-22', 'adjective', 'able to become strong again after a hard time', 'Kids are resilient.'),
  w('ephemeral', 'min', '2026-11-24', 'adjective', 'lasting a very short time', 'Fame can be ephemeral.'),
  w('meticulous', 'sis', '2026-11-26', 'adjective', 'very careful and paying attention to every detail', 'She kept meticulous notes in class.', { ko: '꼼꼼한', src: 'a novel' }),
  w('ubiquitous', 'min', TODAY, 'adjective', 'seeming to be seen everywhere', 'Coffee shops are ubiquitous in this city.', { ipa: 'juːˈbɪkwətəs', ko: '어디에나 있는', src: 'NYT article' }),
  w('serendipity', 'sis', TODAY, 'noun', 'luck that makes you find something good when you are not looking for it', 'Meeting my best friend on the bus was pure serendipity.', { ipa: 'ˌserənˈdɪpəti', ko: '뜻밖의 행운', src: 'a podcast' }),
  w('wistful', 'sis', TODAY, 'adjective', 'full of sad longing for something', 'He gave a wistful smile.'),
];

const menu = (wid: string, day: string): MenuEntry => ({ id: `min__${wid}`, uid: 'min', wid, studiedDay: day, studiedAt: 0 });
const MENU = [menu('candid', '2026-11-21'), menu('resilient', YESTERDAY), menu('ephemeral', '2026-11-24'), menu('meticulous', YESTERDAY), menu('ubiquitous', TODAY)];
const ans = (wid: string, level: number, extra: Partial<Answer> = {}): Answer => ({
  id: `min__${wid}`, uid: 'min', wid, level, mastered: false, rightCount: 0, wrongCount: 0, lastDay: YESTERDAY, ...extra,
});
const ANSWERS = [ans('candid', 1, { wrongCount: 1 }), ans('ephemeral', 5, { mastered: true })];

const DATA: CircleData = {
  status: 'ready',
  words: WORDS,
  menu: MENU,
  answers: ANSWERS,
  guests: [],
  player: { coins: 240, streak: 12, lastFullDay: YESTERDAY },
  players: {
    min: { coins: 240, streak: 12 },
    sis: { coins: 180, streak: 9, animal: 'cat', look: { hat: 'basic-beanie' } },
  },
  members: [
    { uid: 'min', name: 'Min Son', shortName: 'Min', photoURL: null },
    { uid: 'sis', name: 'Sis', shortName: 'Sis', photoURL: null },
  ],
  nudges: [{ from: 'sis', to: 'min', day: TODAY }],
  letters: [],
};

export default function Preview() {
  const params = new URLSearchParams(window.location.search);
  // ?frame=390 shows the page inside a phone-width frame (headless browsers
  // won't lay out narrower than ~500px).
  const frame = params.get('frame');
  if (frame) {
    params.delete('frame');
    return (
      <iframe
        title="preview"
        src={`/preview?${params}`}
        style={{ width: Number(frame), height: '100vh', border: 0, display: 'block' }}
      />
    );
  }
  const screen = params.get('screen') ?? 'today';
  if (screen.startsWith('cafe')) return <CafePreview screen={screen} params={params} />;
  if (screen === 'shop' || screen === 'sets') return <ShopPreview taken={!!params.get('taken')} sets={screen === 'sets'} claimed={!!params.get('claimed')} />;
  if (screen === 'street') return <StreetPreview params={params} />;
  if (screen === 'guide' || screen === 'welcome') {
    return (
      <>
        <main className="page stack">
          {screen === 'welcome' ? (
            <WelcomeCard />
          ) : (
            <GuideScreen section={(params.get('section') as GuideId | null) ?? undefined} onBack={() => {}} />
          )}
        </main>
        <TabBar tab="today" onChange={() => {}} />
      </>
    );
  }
  if (screen.startsWith('me')) return <MePreview fresh={screen === 'me-new'} />;
  const data: CircleData =
    screen === 'done'
      ? { ...DATA, words: [...WORDS, w('candor', 'min', TODAY, 'noun', 'honesty', 'I like her candor.')] }
      : DATA;
  const views: Record<string, TodayView> = {
    recipes: { kind: 'recipes' },
    book: { kind: 'book' },
    practice: { kind: 'practice', entries: bookEntries(DATA.words, DATA.menu, DATA.answers) },
  };
  const noop = async () => {};
  return (
    <>
      <main className="page stack">
        <TodayScreen
          circleName="Min & Sis"
          uid="min"
          today={TODAY}
          data={data}
          onOpenCircle={() => {}}
          onOpenTab={() => {}}
          onPost={noop}
          onStudy={async () => 2}
          onDelete={noop}
          initialView={views[screen]}
          previewLookup={screen === 'lookup' ? { query: 'set', entries: parseMw(learnersSet, 'set', 'mw-learners').slice(0, 1).map((e) => ({ ...e, senses: e.senses.slice(0, 3) })) } : undefined}
        />
      </main>
      <TabBar tab="today" onChange={() => {}} />
    </>
  );
}

function CafePreview({ screen, params }: { screen: string; params: URLSearchParams }) {
  const [player, setPlayer] = useState<Player>(() => ({
    ...DATA.player,
    upgrades: params.get('up') === '0' ? {} : { hintJar: true, tryAgain: true },
    owned: ['basic-pendant-lamp', 'basic-string-lights', 'basic-wall-clock', 'basic-jar-shelf', 'basic-cake-stand', 'basic-plant-pot', 'kenya-baobab-pot', 'basic-round-table', 'kenya-savanna-print', 'basic-lace-curtain'],
    cafe: (params.get('decor')
      ? { ceiling: 'basic-string-lights', 'wall-left': 'basic-wall-clock', shelf: 'basic-jar-shelf', counter: 'basic-cake-stand', 'floor-left': 'kenya-baobab-pot', 'floor-right': 'basic-round-table', 'wall-right': 'kenya-savanna-print', window: 'basic-lace-curtain' }
      : {}) as Record<string, string>,
  }));
  const [book, setBook] = useState(screen === 'cafe-book');
  const L = (letterId: string, guestId: string, templateId: string, words: LetterDoc['words'], day: string, read: boolean): LetterDoc => ({
    letterId, uid: 'min', guestId, templateId, words, day, read,
  });
  const [letters, setLetters] = useState<LetterDoc[]>(() => [
    L('gigi-' + TODAY, 'gigi', 'secret-recipe', { adj: 'ubiquitous', noun: 'serendipity', verb: 'strum' }, TODAY, false),
    L('bruno-best', 'bruno', 'best-friend', { adj: 'meticulous', noun: 'candor', verb: 'strum' }, TODAY, false),
    L('pip-2026-11-30', 'pip', 'first-snow', { adj: 'wistful', adv: 'ruefully' }, '2026-11-30', true),
    L('olive-2026-11-29', 'olive', 'book-club', { noun: 'serendipity', adj: 'ephemeral' }, '2026-11-29', true),
    L('bruno-2026-11-26', 'bruno', 'warm-cup', { adj: 'resilient', noun: 'candor' }, '2026-11-26', true),
  ]);
  const [mail, setMail] = useState<{ letterId?: string } | null>(() =>
    screen === 'cafe-mail' ? {} : screen === 'cafe-letter' ? { letterId: 'gigi-' + TODAY } : null,
  );
  const level = Number(params.get('level') ?? 2);
  const guests: CafeDay['guests'] = [
    { guestId: 'bruno', wid: 'candid', kind: 'review' },
    { guestId: 'mochi', wid: 'resilient', kind: 'new' },
    { guestId: 'gigi', wid: 'meticulous', kind: 'new' },
    { guestId: 'hana', wid: 'wistful', kind: 'new' },
    { guestId: 'pip', wid: 'serendipity', kind: 'new' },
  ];
  const [day, setDay] = useState<CafeDay | null>(() =>
    screen === 'cafe-quiet'
      ? null
      : {
          id: 'min__' + TODAY,
          uid: 'min',
          day: TODAY,
          guests,
          served: (screen === 'cafe-done' ? { 0: true, 1: false, 2: true, 3: true, 4: true } : { 0: true, 1: true }) as CafeDay['served'],
          hintUsed: false,
          retryUsed: false,
        },
  );
  const data: CircleData = {
    ...DATA,
    menu: [...MENU, menu('wistful', YESTERDAY), menu('serendipity', YESTERDAY)],
    answers: [...ANSWERS, ans('meticulous', level)],
    guests: params.get('test')
      ? [{ id: 'min__gigi', uid: 'min', guestId: 'gigi', visits: 6, affinity: 90, stage: 'test-ready', lastVisitDay: YESTERDAY }]
      : [
          { id: 'min__bruno', uid: 'min', guestId: 'bruno', visits: 9, affinity: 100, stage: 'best-friend', lastVisitDay: YESTERDAY },
          { id: 'min__gigi', uid: 'min', guestId: 'gigi', visits: 9, affinity: 100, stage: 'best-friend', lastVisitDay: YESTERDAY },
          { id: 'min__pip', uid: 'min', guestId: 'pip', visits: 8, affinity: 92, stage: 'test-ready', lastVisitDay: YESTERDAY },
          { id: 'min__olive', uid: 'min', guestId: 'olive', visits: 6, affinity: 78, stage: 'close-friend', lastVisitDay: YESTERDAY },
          { id: 'min__mochi', uid: 'min', guestId: 'mochi', visits: 4, affinity: 52, stage: 'good-friend', lastVisitDay: YESTERDAY },
          { id: 'min__hana', uid: 'min', guestId: 'hana', visits: 2, affinity: 28, stage: 'friend', lastVisitDay: YESTERDAY },
          { id: 'min__ella', uid: 'min', guestId: 'ella', visits: 1, affinity: 4, stage: 'stranger', lastVisitDay: TODAY },
        ],
    player,
    words: [
      ...DATA.words,
      w('strum', 'sis', '2026-11-28', 'verb', 'to play a guitar by moving your fingers across the strings', 'He strummed a song.'),
      w('candor', 'sis', '2026-11-28', 'noun', 'the quality of being open and honest', 'I like her candor.'),
      w('ruefully', 'sis', '2026-11-28', 'adverb', 'in a way that shows you feel sorry', 'He smiled ruefully.'),
    ],
    letters,
  };
  if (mail) {
    const letter = mail.letterId ? letters.find((l) => l.letterId === mail.letterId) : undefined;
    return (
      <>
        <main className="page stack">
          {letter ? (
            <LetterView letter={letter} name="Min" today={TODAY} data={data} onBack={() => setMail({})} onOpenInBook={() => {}} />
          ) : (
            <Mailbox
              name="Min"
              today={TODAY}
              data={data}
              onBack={() => setMail(null)}
              onOpen={(l) => {
                setMail({ letterId: l.letterId });
                setLetters((ls) => ls.map((x) => (x.letterId === l.letterId ? { ...x, read: true } : x)));
              }}
            />
          )}
        </main>
        <TabBar tab="cafe" onChange={() => {}} dots={{ cafe: letters.some((l) => !l.read) }} />
      </>
    );
  }
  if (book) {
    return (
      <>
        <main className="page stack">
          <GuestBook cafeName="Min’s Café" today={TODAY} data={data} onBack={() => setBook(false)} />
        </main>
        <TabBar tab="cafe" onChange={() => {}} />
      </>
    );
  }
  return (
    <>
      <main className="page stack">
        <CafeScreen
          uid="min"
          seed="preview"
          today={TODAY}
          data={data}
          day={day}
          onServe={async (seat, ok) => {
            const r = computeServe(data, seatsOf(day!, data.words), seat, ok, TODAY);
            setDay((d) => d && { ...d, served: { ...d.served, [seat.index]: ok } });
            return r;
          }}
          onUseUpgrade={async (which) => setDay((d) => d && { ...d, [which]: true })}
          onBuy={async () => {}}
          onPlace={async (slot, itemId) =>
            setPlayer((p) => {
              const cafe = { ...p.cafe };
              if (itemId) cafe[slot] = itemId;
              else delete cafe[slot];
              return { ...p, cafe };
            })
          }
 onGoToday={() => {}}
          onOpenGuestBook={() => setBook(true)}
          onOpenMailbox={() => setMail({})}
        />
      </main>
      <TabBar tab="cafe" onChange={() => {}} dots={{ cafe: letters.some((l) => !l.read) }} />
    </>
  );
}

function MePreview({ fresh }: { fresh: boolean }) {
  const [player, setPlayer] = useState<Player>(() =>
    fresh ? { coins: 240, streak: 12 } : { coins: 240, streak: 12, animal: 'bear', unlockedAnimals: ['gigi'] },
  );
  const g = (guestId: string, affinity: number) => ({ id: `min__${guestId}`, uid: 'min', guestId, visits: 5, affinity, stage: '', lastVisitDay: YESTERDAY });
  const data: CircleData = { ...DATA, player, guests: [g('gigi', 100), g('pip', 90), g('olive', 52), g('bruno', 64), g('hana', 28)] };
  return (
    <>
      <main className="page stack">
        <MeScreen
          name="Min"
          data={data}
          onSave={async (c) => {
            if ((c.cost ?? 0) > player.coins) throw new Error('You need more coins.');
            setPlayer((p) => {
              const next: Player = { ...p, coins: p.coins - (c.cost ?? 0) };
              if (c.animal !== undefined) next.animal = c.animal;
              if (c.playAs === null) delete next.playAs;
              else if (c.playAs !== undefined) next.playAs = c.playAs;
              if (c.look) next.look = c.look;
              if (c.ownLook) next.ownLook = c.ownLook;
              return next;
            });
          }}
        />
      </main>
      <TabBar tab="me" onChange={() => {}} />
    </>
  );
}

/** Owns all of Paris and the first 12 / 7 / 3 items of Kenya, Toronto and Korean, like design 11-sets. */
const SETS_OWNED = [
  ...catalog.items.filter((i) => i.theme === 'paris').map((i) => i.id),
  ...catalog.items.filter((i) => i.theme === 'kenya').slice(0, 12).map((i) => i.id),
  ...catalog.items.filter((i) => i.theme === 'toronto').slice(0, 7).map((i) => i.id),
  ...catalog.items.filter((i) => i.theme === 'korean').slice(0, 3).map((i) => i.id),
];

function ShopPreview({ taken, sets: openSets, claimed }: { taken: boolean; sets: boolean; claimed: boolean }) {
  const [player, setPlayer] = useState<Player>({
    coins: 240,
    streak: 12,
    animal: 'bear',
    owned: SETS_OWNED.filter((id) => id !== 'paris-croissant-case'),
    ...(claimed ? { claimedSets: ['paris'] } : {}),
  });
  const [sets, setSets] = useState(openSets);
  const [theme, setTheme] = useState<string>();
  if (sets) {
    return (
      <>
        <main className="page stack">
          <SetsScreen
            data={{ ...DATA, player: { ...player, owned: [...(player.owned ?? []), 'paris-croissant-case'] } }}
            onBack={() => setSets(false)}
            onSeeItems={(t) => {
              setTheme(t);
              setSets(false);
            }}
            onClaim={async (t) => setPlayer((p) => ({ ...p, coins: p.coins + 100, claimedSets: [...(p.claimedSets ?? []), t] }))}
          />
        </main>
        <TabBar tab="shop" onChange={() => {}} />
      </>
    );
  }
  const owners = taken ? Object.fromEntries(catalog.items.filter((i) => i.rarity === 'unique').map((i) => [i.id, 'sis'])) : {};
  return (
    <>
      <main className="page stack">
        <ShopScreen
          cid="preview"
          uid="min"
          today={TODAY}
          data={{ ...DATA, player }}
          uniqueOwners={owners}
          now={new Date(2026, 11, 2, 18, 48)}
          onOpenSets={() => setSets(true)}
          theme={theme}
          onClearTheme={() => setTheme(undefined)}
          onBuy={async (item) => {
            if (item.price > player.coins) throw new Error('You need more coins.');
            const place = !!item.slot && !player.cafe?.[item.slot];
            setPlayer((p) => ({
              ...p,
              coins: p.coins - item.price,
              owned: [...(p.owned ?? []), item.id],
              ...(place ? { cafe: { ...p.cafe, [item.slot!]: item.id } } : {}),
            }));
            return place;
          }}
        />
      </main>
      <TabBar tab="shop" onChange={() => {}} />
    </>
  );
}

const EXTRA_MEMBERS = [
  { uid: 'mom', name: 'Mom', animal: 'rabbit', look: { hat: 'basic-chef-hat' } },
  { uid: 'dad', name: 'Dad', animal: 'bear', look: { hat: 'kenya-safari-hat', extra: 'basic-round-glasses' } },
  { uid: 'jun', name: 'Jun', animal: 'cat', look: { clothes: 'basic-striped-shirt' } },
  { uid: 'ara', name: 'Ara', animal: 'rabbit', look: { hat: 'paris-pink-bow' } },
];

function StreetPreview({ params }: { params: URLSearchParams }) {
  const count = Math.min(6, Math.max(1, Number(params.get('members') ?? 2)));
  const extra = EXTRA_MEMBERS.slice(0, Math.max(0, count - 2));
  const [nudges, setNudges] = useState<Nudge[]>(DATA.nudges);
  const circle: Circle = {
    id: 'preview',
    name: 'Our circle',
    code: 'K7QM2X',
    owner: 'min',
    members: ['min', 'sis', ...extra.map((m) => m.uid)].slice(0, count),
    bricks: Number(params.get('bricks') ?? 86),
    createdAt: 0,
  };
  const data: CircleData = {
    ...DATA,
    player: { ...DATA.player, animal: 'bear', look: { hat: 'basic-beret', clothes: 'basic-apron', extra: 'basic-red-scarf' } },
    players: {
      ...DATA.players,
      min: { coins: 240, streak: 12, lastFullDay: YESTERDAY, animal: 'bear', look: { hat: 'basic-beret', clothes: 'basic-apron', extra: 'basic-red-scarf' } },
      sis: { coins: 180, streak: 9, lastFullDay: YESTERDAY, animal: 'cat', look: { hat: 'basic-beanie', clothes: 'basic-apron', color: '#9C7BE0' } },
      ...Object.fromEntries(extra.map((m) => [m.uid, { coins: 50, streak: 0, animal: m.animal, look: m.look } as Player])),
    },
    members: [...DATA.members, ...extra.map((m) => ({ uid: m.uid, name: m.name, shortName: m.name, photoURL: null }))],
    nudges,
  };
  return (
    <>
      <main className="page stack">
        {params.get('banner') && <NudgeBanner cid="preview" uid="min" today={TODAY} data={data} onPost={() => {}} />}
        <StreetScreen
          circle={circle}
          uid="min"
          today={TODAY}
          data={data}
          onNudge={async (to) => setNudges((n) => [...n.filter((x) => !(x.from === 'min' && x.to === to)), { from: 'min', to, day: TODAY }])}
          onOpenMyCafe={() => {}}
        />
      </main>
      <TabBar tab="street" onChange={() => {}} />
    </>
  );
}
