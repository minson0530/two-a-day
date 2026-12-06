# Two a Day: Build Spec (v2)

Two a Day is a cozy café game for a small family circle. Every day each person posts **two English words** they found. Everyone then runs their own little café, where animal guests "order" the other members' words by definition. Serving the right word earns coins. Coins buy furniture and clothes from a daily shop. New items bring new guests, and guests fill a **guest book**. Each guest has an **affinity** meter (0–100%) that fills slowly with every visit. At 50% it sends letters written with your learned words; at 100% you can **play as that guest**.

It is for two sisters first and maybe more family later, so it has to work well with 2 people and still work with 6. It may grow into a business, so keep the code clean and the content data-driven.

**Status:** step 1 (project setup) is done. Start at step 2.

**Design reference:** the mockups in `design/` (1-today, 2-new-recipes, 3-cafe, 4-recipe-book, 5-shop, 6-me, 7-guests, 8-street, 9-mailbox, 10-letter, 11-sets). Match their layout, colors, type and tone.

---

## Stack (unchanged)

- **Vite + React + TypeScript**: a static single-page app.
- **Firebase** (free Spark plan): Google sign-in, Cloud Firestore, Firebase Hosting.
- **Dictionary:** Merriam-Webster Learner's, then Collegiate, then the Free Dictionary API.
- No backend server in v1. Everything runs in the browser and is protected by Firestore security rules.
- **Art is SVG drawn in code** from small parts. No image files except fonts.

## Environment variables (`.env.local`, never committed)

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_MW_LEARNERS_KEY=
VITE_MW_COLLEGIATE_KEY=
```

Keep a `.env.example` with the keys and no values.

---

## UI language and tone

- **All UI text is simple English.** Short words, short sentences, sentence case. Write for an English learner.
  - Good: "Look up", "Your 2 words", "Buy for 180", "Serve a guest 3 times to unlock".
  - Avoid: idioms, long words, jargon ("Acquire", "Insufficient balance").
- Learning content (words, definitions, examples, letters) is English.
- The optional "Korean meaning" field shows Korean text, so load a Korean-capable font for it (Noto Sans KR).
- Error text says what happened and what to do: "Not enough coins. Serve more guests to earn some."

## Look

- Cozy and cute. Warm peach page `#FFF4E6`, white cards with a soft solid shadow (`0 4px 0 #EAD6C2`), radius 18–26px.
- Accent colors: coral `#FF7A59` (main buttons), mint `#7BC8A4` (café), sky `#6FB6E0` (street), gold `#F6B93B` (coins), lavender `#9C7BE0` (Sis).
- Fonts: **Baloo 2** (800) for headings and headwords, **Nunito** for body, **Patrick Hand** for letters.
- Mobile-first, 390px wide design, works up to tablet. Bottom tab bar: **Today, Café, Shop, Me, Street**.
- Tap targets at least 44px, inputs 16px. No `alert`, `confirm` or `prompt`. Every list has an empty state, every network call has loading and error states.

---

## Core rules and numbers

All numbers live in one file, `src/game/config.ts`, so they're easy to tune.

| Rule | Value |
| --- | --- |
| Words per person per day | max 2 |
| Coins per word posted | 10 |
| Coins per new recipe studied | 2 (max 6 a day) |
| Coins per right answer in the café | 5 |
| Bonus for serving every guest that day | 5 |
| Bonus for a 7-day personal streak (once per 7 days) | 30 |
| Bonus for completing a theme set | 100 (once per set) |
| Guests per day | 3–5 (see Café) |
| Affinity: right serve | +10% |
| Affinity: wrong serve (still visited) | +3% |
| Affinity: guest likes an item in your café | +4% extra |
| Affinity: you wear an item the guest likes | +4% extra |
| Affinity: rare guest, or serving in another member's café | half of the above |
| Same guest visits a user's café | at most once per day |
| Shop items per day | 6 |
| Prices | Common 30–80, Rare 120–250, One of a kind 400–600 |
| Change an outfit color | 10 |

- **Personal streak:** consecutive days on which this person posted 2 words. There is **no group streak**.
- **Day** = the poster's local date `YYYY-MM-DD`.

---

## Systems

### 1. Today (post words)
- Look up a word, show every sense (definition + up to 2 examples + audio), let the user tick the senses to save, or "Write my own".
- Optional: Korean meaning, "Found in" source.
- Validation: max 2 per day per circle; no repeat of a word you already posted (case-insensitive); at least one sense.
- On save: +10 coins, +1 brick for the circle street, update streak.
- Below: "Sis's words today" (other members' words posted today).

### 1b. New recipes (study before the quiz)
Words are the café's **recipes**. A user must study a word before guests can order it.
- When another member posts a word, it appears for this user as a **new recipe** ("2 new recipes" banner on Today and in the café).
- **Recipe card** (one word per card, swipe or Next): front = word + play sound; tap to flip; back = part of speech, definition(s), examples, who posted it and where they found it, Korean meaning (small, as a reference). Button **Got it**.
- Got it → the word goes on this user's **menu**, +2 coins (max 6 a day). The word can be ordered by guests **from the next day** (study → wait a day → quiz).
- Words the user posted themselves go on their own menu right away (they already looked them up), but guests only order other members' words.
- Unstudied words wait in the "New recipes" list; there is no penalty for studying late.
- After a wrong answer in the café, show the word's recipe card again (definition, example, sound) before moving on.

### 1c. Recipe book (My words)
- Every word on the user's menu, newest first. Search, and filters: Learning, Mastered, Missed (wrong at least once), and by member.
- Each row: word, part of speech, level dots (●●●○○), Mastered badge.
- **Practice** button: a free flashcard review of the filtered list (flip cards, "I knew it" / "Not yet"). No coins, no level change.
- Mastered words also appear on the café's menu board as a drink name ("Meticulous Latte"), visible to visitors.

### 2. My café (the daily quiz)
- **Guest list for today** is built once per user per day:
  - **New-word guests:** one per word on this user's menu (studied **before today**, posted by another member) that this user has not answered yet, oldest first, up to 4.
  - **Regulars (review):** one guest bringing a word this user got wrong before, if any (spaced: wrong words come back after 1, 3 and 7 days).
  - Total 3–5. If fewer than 3 words are ready, fill with older menu words, or show "Your café is quiet today. Study new recipes to get guests tomorrow."
- Each guest is an animal from the user's **guest pool** (see Guest book), picked by a seeded random so it's stable for the day.
- Each guest orders one word. The **quiz format depends on this user's level for that word** (see Quiz formats below).
- Hint (levels 1–3): an example sentence with the word blanked as `____` (stem match).
- Right: +5 tip, happy animation, affinity up. Wrong: the guest shows the right word kindly, affinity +3%, and the word joins the review queue.
- **Best friend test:** when a guest is at 90% or more, its order is a typing challenge: show the definition, the user types the word (case-insensitive, trim spaces). Right → 100% and unlock. Wrong → stays at 90%+, try again on its next visit.
- All guests served right: +5 bonus.
- **Café upgrades** (bought in a small "Upgrades" sheet from the café screen): Hint jar (show first letter, 1/day, 120), Try again (one retry, 1/day, 200), Extra seat (+1 review guest/day, 250).

### 2b. Quiz formats and word levels
Each user has a **level (1–5) per word**, stored on their answer doc. Level starts at 1.

| Level | Format | Guest order | Choices |
| --- | --- | --- | --- |
| 1 | Word → meaning | "What does *meticulous* mean?" | 4 definitions |
| 2 | Meaning → word | "Can I get a word that means *very careful*?" | 4 words |
| 3 | Fill the blank | "She kept ____ notes in class." (uses a saved example; if none, use level 2) | 4 words |
| 4 | Spell it | Meaning shown; tap shuffled letter tiles in order | letter tiles (word letters + 2 extra) |
| 5 | Type it | Meaning shown; type the word | text input |

- Right: level +1. Wrong: level −1 (min 1) and the word joins the review queue. A right answer at level 5 marks the word **Mastered** (review every 30 days).
- The Best friend test is always format 5, whatever the level.
- Typing and spelling: case-insensitive, trim spaces, accept the saved headword only.
- **Never** use a Korean-meaning → English-word format. The Korean meaning is shown on word cards only, as a reference.

### 2c. Distractors (wrong choices) from a built-in word bank
Early on the circle has few words, so wrong choices come from a bundled word bank.
- `src/content/wordbank.json`: about 5,000 entries `{ w, pos, def, freq }` built **once** by a script (`scripts/build-wordbank.ts`) from **WordNet** (free license; keep its license file in `src/content/LICENSE-wordnet`). Keep only single words, 4–14 letters, common enough to be real but not trivial (drop the ~1,000 most frequent words). Use a frequency list such as a public-domain word-frequency file for `freq`; if none is available, ask me.
- **Picking distractor words** for a target word: same part of speech; length within ±3; prefer a shared ending (-ous, -tion, -ive, -ity…) or first letter; similar frequency band; never the target, its stems or synonyms that also fit the definition.
- **Picking distractor definitions** (level 1): definitions of bank words with the same part of speech and similar length.
- **Mix with circle words:** when the circle has 8+ words of the same part of speech, use 1–2 circle words among the 3 distractors (it doubles as review).
- When a word is saved, precompute `distractors: { words: [6], defs: [6] }` and store them on the word doc; each quiz picks 3 at random from them (plus circle words when available).
- Unit-test the picker with fixtures (ubiquitous → -ous adjectives; set (verb) → verbs).

### 3. Me (character)
- Each person plays as one animal barista, drawn from parts: body, ears, face, hat, clothes (apron/shirt), extras (glasses, scarf, necklace), and colors.
- **Start:** pick one of 3 starter animals: bear, cat, rabbit.
- **Unlock:** a guest at 100% affinity (Best friend) unlocks as a playable **guest character**: its animal plus its signature outfit. Two guests of the same animal (cat and painter cat) unlock separately. Locked ones show grey with their affinity, like "64%".
- Wardrobe tabs: Hats, Clothes, Extras, plus a color row. Owned items are free to swap. Items not owned show "In shop".
- The character appears behind the café counter, in the header avatar, and on the street.

### 4. Today's shop
- Every day at local midnight the shop shows **6 items**, a mix of furniture and clothes, picked by a **seeded random** from the catalog. Seed = `circleId + date + userId`, so it's stable all day with no server.
- Each card: rarity badge, art, name, theme name, "Brings: <guest>", price.
- Rarity weights: Common 60%, Rare 32%, One of a kind 8%.
- **One of a kind:** only one person in the circle can own it. Buying uses a **Firestore transaction** on `circles/{cid}/unique/{itemId}`: if the doc exists, the buy fails ("Taken by Sis"). Others see the card greyed with "Taken by <name>".
- Filter chips: All, Furniture, Clothes.
- Buying deducts coins (also in a transaction with the user's coin balance).

### 5. Decorate my café
- Furniture is placed in **slots** in the café scene (v1: no free dragging): wall left, wall right, shelf, counter, floor left, floor right, window, ceiling light. Each item has a `slot` type.
- Tap a slot → pick from owned items for that slot.

### 6. Guest book
- Shows every guest in the catalog. Met guests show their portrait, name and a heart meter with their affinity. Best friends carry a "Can play" badge.
- **Affinity stages:** 25% Friend (name and short bio show), 50% Good friend (first letter), 75% Close friend (one item of the guest's outfit is gifted), 90% Best friend test, 100% Best friend (playable). Affinity never goes down.
- **Pacing goal:** first unlock in 1–2 weeks (about 6 visits), normal theme guests in 3–5 weeks, rare guests in about 2 months, all 30 in 6–8 months. Tune with `config.ts`.
- Unmet guests are a "?" silhouette with a hint from their `likes` ("Likes snowy things"). Rare guests have a gold frame.
- Theme filter chips: All, Kenya, Toronto, Korean, Paris.
- **How guests appear:** a guest joins the user's guest pool when the user's café has at least one item the guest likes (base guests are always in the pool). Rare guests need a specific One of a kind item, so they only visit that owner's café; other members can raise a rare guest's affinity by visiting that café (v1.1, half gain).

### 7. Letters and mailbox (v1.1)
- When a guest reaches 50% affinity, and then about every 7 days, it sends a short letter (3–4 sentences) that uses 2–3 of the user's learned words.
- **Templates:** `src/content/letters.json` (provided). Slots: `{name}`, `{guest}`, `{noun}`, `{verb}`, `{adj}`, `{adv}`. Follow the `_rules` block in that file (base-form verbs, no slot word reused in one letter, skip a template if a part of speech is missing, no repeat within 30 days). The `best-friend` template is sent once, when a guest reaches 100%.
- Store each sent letter as `circles/{cid}/letters/{uid}__{letterId}`: `{ uid, guestId, templateId, words: { noun?: wid, verb?: wid, adj?: wid, adv?: wid }, day, read }` so it renders the same every time.
- **Mailbox** (design 9-mailbox): opened from an envelope button in the café header with an unread count, and a red dot on the Café tab while letters are unread. Rows: guest face, name, date, first line in Patrick Hand, friendship stage, unread dot. Newest first.
- **Reading a letter** (design 10-letter): paper card with ruled lines, Patrick Hand 21px, guest stamp top right, signed by the guest. Learned words are underlined in coral and are buttons; tapping one opens a small card under the letter with the word, part of speech, play sound, first definition and "Open in recipe book". Opening a letter marks it read.

### 7b. Theme sets
- A set = every catalog item (furniture and clothes) with that `theme`. Progress = owned / total.
- **Theme sets screen** (design 11-sets): opened from a "Sets" button in the shop header. One card per theme: name, 5 palette swatches (filled in proportion to progress), progress bar, "12 of 22 owned", "10 more to get", "See items" (opens the shop filtered to that theme). A complete set shows "Complete" and a **Claim 100 coins** button (once per set, store `claimedSets: [theme]` on the player doc).
- When a purchase completes a set, show a toast: "Paris Bakery set complete! Claim 100 coins in Sets." 

### 8. Café street (v1.1)
- All circle members' cafés side by side, each with its owner's character in front. Empty lots with an "Invite" sign (shows the invite code).
- **Bricks:** every word any member posts adds 1 brick. Milestones add street decor (lamp 40, bench 80, fountain 120, bridge 200…). The street never shrinks.
- "Today" row: each member's avatar with a ring (2/2 green, 1/2 gold, 0/2 grey) and their personal streak. Tap to "nudge" (shows a friendly banner next time they open the app; no push in v1).
- "Visit" opens another member's café read-only.

---

## Content catalog (data, not code)

All content lives in `src/content/` as JSON, validated at build time with zod.

```
themes.json      [{ id, name, colors: { a, b, c, d } }]
items.json       [{ id, name, kind: "furniture"|"hat"|"clothes"|"extra", slot?, theme, rarity, price, art: { shape, palette? }, brings?: guestId }]
guests.json      [{ id, name, animal, theme, rare: bool, likes: [itemId|tag], hint, outfit: { hat?, clothes?, extra?, color } }]
letters.json     provided: { _rules, templates: [{ id, slots: [pos], text, trigger? }] }
```

**v1 content targets** (start with fewer while building, then fill in):

| Theme | Furniture | Clothes | Guests (rare) |
| --- | --- | --- | --- |
| Basic (no theme) | 12 | 6 | bear, cat, rabbit, owl, penguin, fox, dog, hedgehog, duck, panda |
| Kenya Safari | 15 | 7 | giraffe, elephant, zebra, cheetah (lion king) |
| Toronto Snow Christmas | 15 | 7 | raccoon, beaver, moose, Canada goose (polar bear) |
| Korean Gamsung | 15 | 7 | magpie, jindo dog, squirrel, tiger cub (haetae) |
| Paris Bakery | 15 | 7 | poodle, pigeon, swan, hedgehog baker (painter cat) |

Each theme also has 2–3 **unique shapes** drawn just for it (baobab, CN Tower, mother-of-pearl cabinet, Eiffel print…). Everything else reuses base shapes with the theme palette.

## Art system (`src/art/`)

- `Character.tsx`: `<Character animal hat clothes extra colors size />` composes SVG parts in one 200×220 coordinate space. Parts: `ears/<animal>`, `face/<animal>`, `body`, `hats/<id>`, `clothes/<id>`, `extras/<id>`. Guests and the player use the same component.
- `Furniture.tsx`: `<Furniture shape palette size />` draws a base shape (chair, stool, table, lamp, pot, shelf, frame, rug, counter, cabinet…) in a theme palette.
- Flat shapes, no gradients, no outlines thicker than 2px, cute faces (dot eyes, blush). Match the mockups.
- Add a dev-only `/gallery` page that renders every item and guest from the catalog, to check art quickly.

---

## Firestore data model

```
users/{uid}
  name, photoURL, createdAt

circles/{cid}
  name, code, owner, members: [uid], bricks, createdAt

circles/{cid}/players/{uid}
  coins, streak, lastFullDay, animal, unlockedAnimals: [id],
  look: { hat, clothes, extra, colors }, owned: [itemId], cafe: { <slot>: itemId },
  upgrades: { hintJar, tryAgain, extraSeat }, claimedSets: [theme]

circles/{cid}/words/{wid}
  word, ipa?, audio?, senses: [{ pos, def, ex: [] }], ko?, src?, by, day, at, source,
  distractors: { words: [string], defs: [string] }

circles/{cid}/menu/{uid}__{wid}
  uid, wid, studiedDay, studiedAt          (a word is on the user's menu once studied)

circles/{cid}/answers/{uid}__{wid}
  uid, wid, level (1–5), mastered, rightCount, wrongCount, lastDay, nextReview?

circles/{cid}/guests/{uid}__{guestId}
  uid, guestId, visits, affinity (0–100), stage, lastVisitDay, bestFriendAt?

circles/{cid}/letters/{uid}__{letterId}
  uid, guestId, templateId, words: { noun?, verb?, adj?, adv? } (word ids), day, read

circles/{cid}/unique/{itemId}
  owner, at

circles/{cid}/days/{uid}__{day}
  guests: [{ guestId, wid }], served: [...], shop: [itemId]     (cache of today's seeded picks)
```

## Security rules (`firestore.rules`)

- Keep v1 rules for users, circles and words. `answers/{uid}__{wid}`: members read; only that user creates **and updates** it (levels change over time).
- `players/{uid}`: members read; only that user writes their own doc. Coins can only go **up by at most 60 per write** or **down** (spending). This is a family app, so light checks are enough; note it in a comment.
- `guests`, `days`, `menu`, `letters`: members read; only the owning user (`uid` prefix) writes.
- `unique/{itemId}`: members read; **create only**, with `owner == request.auth.uid`; no update or delete.
- Emulator tests: at least one allow and one deny per rule.

---
## Dictionary look-up (`src/lib/dictionary.ts`)

`lookup(word): Promise<Entry[]>`, where `Entry = { headword, ipa?, audio?, source, senses: {pos, def, ex[]}[] }`.

1. **Merriam-Webster Learner's**: `https://www.dictionaryapi.com/api/v3/references/learners/json/{word}?key=KEY`.
2. If that returns nothing usable, try **Merriam-Webster Collegiate**: `.../references/collegiate/json/{word}?key=KEY`.
3. If that also fails, try the **Free Dictionary API**: `https://api.dictionaryapi.dev/api/v2/entries/en/{word}`.

### Parsing Merriam-Webster responses
- **Word not found:** the API returns an **array of strings**, which are spelling suggestions. Show them as clickable "Did you mean…" chips.
- **Which entries to keep:** only entries where `meta.id`, with the `:n` suffix removed, matches the word, or where `meta.stems` includes it (compare case-insensitively). Keep at most 3 entries.
- **Headword:** `hwi.hw`, with the `*` syllable dots removed.
- **Part of speech:** `fl`.
- **IPA:**
  - Learner's: `hwi.prs[0].ipa`.
  - Collegiate: `hwi.prs[0].mw`. This is MW's own notation rather than IPA; show it as-is.
- **Audio:** take `prs[0].sound.audio` and build the URL `https://media.merriam-webster.com/audio/prons/en/us/mp3/{subdir}/{audio}.mp3`. The subdir is:
  - `bix` if the name starts with "bix"
  - `gg` if it starts with "gg"
  - `number` if it starts with a digit or punctuation
  - otherwise, the first letter
- **Senses:** walk `def[].sseq` recursively. Handle each item type:
  - `sense` / `sen`: use its `dt`.
  - `bs`: use `bs.sense.dt`.
  - `pseq`: recurse into it.
- **Reading each `dt`:**
  - `["text", "..."]` is the definition.
  - `["vis", [{t: "..."}]]` holds example sentences.
  - `["uns", [[...]]]` is a usage note that can also contain `vis`.
  - Skip senses that have no text.
- **Cleaning MW markup tokens:**
  - Remove `{bc}`, `{it}`, `{/it}`, `{wi}`, `{/wi}`, `{phrase}`, `{/phrase}`, `{gloss}`, `{/gloss}`.
  - Turn `{ldquo}` and `{rdquo}` into curly quotes.
  - For `{sx|a|b|c}`, `{a_link|a}`, `{d_link|a|b}`, `{i_link|a|b}`, `{et_link|a|b}`, `{mat|a|b}`, `{dxt|a|b|c}`, keep `a`.
  - Then strip any `{...}` left over.
  - Trim leftover leading punctuation and whitespace.
- **Fallback:** if `def` is missing, use `shortdef[]` with no examples.

### Parsing the Free Dictionary API
- Read `meanings[].partOfSpeech` and `meanings[].definitions[].{definition, example}`.
- Take `phonetic` (or `phonetics[].text`) as the IPA, and the first `phonetics[].audio` that has an https URL as the audio.

### Tests
- Write unit tests (Vitest) for the parser and the token cleaner, using saved JSON fixtures in `src/lib/__fixtures__/`.
- Fetch real responses for **ubiquitous**, **set**, **run** and one misspelling (**ubiquitus**) once, with the real keys, and save them as fixtures. Never re-fetch them in tests.

---

## Build steps

Work one step at a time. After each step run the tests and the type check, commit, and give a short status update. Ask before adding a dependency not named here.

1. ~~Project setup~~ (done)
2. **Dictionary module** with fixtures and tests (section above).
3. **Firebase + sign-in + circles:** Google sign-in (popup, redirect fallback), create `users/{uid}`, create a circle (6-character code, no 0/O/1/I), join by code, circle switcher, invite code with Copy.
4. **Content and art foundation:** the word bank build script and `wordbank.json`, the distractor picker (tested), zod schemas, a starter catalog (Basic theme + 1 theme, about 20 items and 8 guests), `Character` and `Furniture` components, the `/gallery` page, `config.ts`, and a seeded random helper (tested).
5. **Today + study:** add words, coins, bricks, personal streak, the New recipes flow (recipe cards, Got it, menu), and the Recipe book with Practice.
6. **My café:** daily guest list, the 5 quiz formats and word levels, hint, tips, bonus, review queue, affinity, Best friend typing test, unlock, and the My words page. Unit-test the guest-list builder, the review schedule and the affinity math.
7. **Me:** starter animal pick, wardrobe, colors, unlocked guest characters.
8. **Shop + decorate:** daily seeded shop, rarity weights, buy transaction, One of a kind transaction, café slots.
9. **Guest book:** met/unmet, hints, theme filter, guest pool rule.
10. **Rules + emulator tests**, then fill the v1 catalog to the target counts for all 4 themes.
11. **Deploy** (only when asked): `npm run deploy`.

**v1.1:** letters and mailbox, theme sets screen and bonus, café street (bricks, milestones, visiting, nudge).

**Later:** "Sentence of the day" with an AI coach on Cloudflare Workers AI (free tier), gifting One of a kind items, more themes (Hawaiian Beach, Cozy Library, Space Diner, Forest Treehouse, Retro Arcade, Rainy Day) and seasonal sets, Android app with Capacitor.

## Deploy

- `firebase.json`: hosting serves `dist/` with an SPA rewrite to `/index.html`, and points at `firestore.rules`.
- npm scripts: `dev`, `build`, `test`, `emulators`, `deploy` (`npm run build && firebase deploy`).
- `README.md`: setup, environment variables, running locally, deploying, how to add an item or guest to the catalog.
