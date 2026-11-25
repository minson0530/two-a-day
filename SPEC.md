# Two a Day — Build Spec (v1)

A shared vocabulary web app. Small groups ("circles") of friends or family each post **two English words a day**, along with where they found them. Everyone is quizzed on the *other* members' words. Points, a weekly board and a shared circle streak keep people motivated.

It started as a replacement for two sisters texting each other Merriam-Webster screenshots every day. Longer term it may become a business, so the code should be clean enough to grow, and later be wrapped as an Android app with Capacitor.

---

## Stack

- **Vite + React + TypeScript**: a static single-page app.
- **Firebase**:
  - Authentication: Google sign-in only.
  - Cloud Firestore: the database.
  - Firebase Hosting: where it's deployed.
- **Dictionary data**: Merriam-Webster Learner's API first, then Merriam-Webster Collegiate, then the Free Dictionary API as a last fallback.
- No backend server in v1. Everything runs in the browser and is protected by Firestore security rules.
- Plain CSS (CSS modules or one global stylesheet). No UI framework needed.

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

Commit a `.env.example` that has the keys but no values. Make sure `.gitignore` ignores `.env.local`.

Known limitation: the Merriam-Webster keys end up in the built JS bundle, which is acceptable for a non-commercial v1. Leave a `TODO` noting that, for a commercial version, look-ups should move behind a Cloud Function so the keys stay hidden.

---

## Features

### 1. Sign-in
- Use "Continue with Google". Try a popup first, and fall back to a redirect if the popup is blocked (this happens on mobile).
- On first sign-in, create `users/{uid}` with the user's `name` and `photoURL`, taken from their Google profile.

### 2. Circles
- A user can **create** a circle by giving it a name. Each circle gets a random 6-character invite code made of uppercase letters and digits, with no 0, O, 1 or I.
- A user can **join** a circle by entering its invite code.
- A user can belong to several circles. A switcher in the header changes the current circle, and the last one used is remembered in localStorage.
- The circle header shows the circle's name, its invite code with a Copy button, and the **circle streak**.
- Only the circle's owner can rename it.

### 3. Today tab
- Shows "Your two for today", plus how many slots you have left (0–2). Use the device's local date in YYYY-MM-DD form.
- **Add a word:**
  1. The user types a word and presses **Look up** (or Enter).
  2. The app shows **every sense** that comes back, grouped by entry and part of speech. Each sense shows:
     - its definition
     - up to 2 example sentences
     - a checkbox. The first sense is checked by default.
  3. Show the headword, the IPA pronunciation, and a ▶ button that plays the audio if the dictionary has a recording.
  4. If the user doesn't like any of the senses, a "Write my own" option lets them type their own definition and example.
  5. Optional fields: **Korean meaning**, and **Where did you find it?** (a podcast, an article, and so on).
  6. **Save** stores only the senses the user checked.
- Validation:
  - A user can post at most 2 words per day per circle.
  - A user can't post a word they've already posted in that circle (compare case-insensitively).
  - At least one sense must be saved.
- Below the form: "From your circle today", showing what the other members posted today.
- A user can delete their own words. Delete takes two taps, with no `confirm()` dialog.

### 4. All words tab
- Every word in the circle, newest first, grouped by day.
- A search box that matches the word, its definitions, its examples, the Korean meaning and the source.
- A filter by member.
- Each word card shows:
  - the headword, IPA and ▶ audio button
  - the numbered senses, each with its part of speech (in italics), its definition and its examples (in italics)
  - the Korean meaning as a small tag
  - "found in …"
  - the poster's name and the day

### 5. Quiz tab
- The question pool is words posted by *other* members that the current user hasn't answered yet.
- Question format:
  - Show one saved sense's definition, and ask "Which word means…?"
  - Offer 4 options: the correct word plus 3 other words from the circle. If there are fewer, use what's available.
  - Show an optional hint: an example sentence with the word blanked out as `____`. Match the word's stem so that inflected forms like "ubiquitously" are blanked too.
- After the user answers:
  - Mark the right option green and the wrong one red.
  - Show the full word card.
  - Save the answer and show a **Next** button.
- Keep a running score for this session, like "4 / 5".
- Each word is answered once per user. Its first answer is the one that counts.
- When there are no words left, show "You're all caught up".

### 6. Board tab
- **Points:**
  - 10 points for each word posted.
  - 5 points for each correct quiz answer.
- Show bars for **This week** (the last 7 days, including today) and for **All time**.
- **Circle streak:** the number of consecutive days, ending today or yesterday, on which *every* member posted 2 words. Today only counts once everyone has finished it.
- **Personal streak:** the number of consecutive days the user posted 2 words.
- Compute everything on the client from `words` and `answers`. No stored counters.

---

## Firestore data model

```
users/{uid}
  name, photoURL, createdAt

circles/{cid}
  name, code, owner (uid), members: [uid], createdAt

circles/{cid}/words/{wid}
  word        string   headword as written ("ubiquitous")
  ipa         string?
  audio       string?  full https URL
  senses      [{ pos, def, ex: [string] }]   only the senses the user picked
  ko          string?  Korean meaning
  src         string?  where they found it
  by          uid
  day         "YYYY-MM-DD" (poster's local date)
  at          serverTimestamp
  source      "mw-learners" | "mw-collegiate" | "freedict" | "manual"

circles/{cid}/answers/{uid}__{wid}
  uid, wid, ok (bool), day, at
```

## Security rules (`firestore.rules`): write these and deploy them

- `users/{uid}`:
  - Any signed-in user can read it.
  - Only the user themself can write it.
- `circles/{cid}`:
  - Any signed-in user can read it, which is needed to look up a circle by its invite code.
  - **create**: allowed only if `owner == request.auth.uid` and `members == [request.auth.uid]`.
  - **update**:
    - The owner may change `name` only.
    - Any signed-in user may add **only themself** to `members`. The keys changed must be exactly `['members']`, the new members must equal the old members plus the caller's uid, and nobody may be removed.
  - **delete**: the owner only.
- `circles/{cid}/words/{wid}`:
  - Members can read.
  - Members can create, but only with `by == request.auth.uid`.
  - Only the author can update or delete.
- `circles/{cid}/answers/{aid}`:
  - Members can read.
  - A member can create an answer only if `uid == request.auth.uid` and the doc id starts with `request.auth.uid + '__'`.
  - No updates, which enforces "the first answer counts".
- "Member" means `request.auth.uid in get(/databases/$(database)/documents/circles/$(cid)).data.members`.
- Test the rules with the Firestore emulator (`@firebase/rules-unit-testing`): at least one allow test and one deny test for each rule above.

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

## Design

- **Feel:** a clean pocket dictionary page.
  - Headwords in **Newsreader** (Google Font, a serif) at about 30px.
  - Body text in **Public Sans**.
  - White page, near-black ink, one cobalt accent (`#3346ff`).
  - Rounded cards with a thin border.
  - A dark theme via `prefers-color-scheme`.
- **Layout:** mobile-first, one column, max width 760px.
- **Navigation:** a sticky tab bar with Today, All words, Quiz and Board.
- **Controls:** tap targets at least 44px and inputs at 16px, so iOS doesn't zoom in.
- **States:** every list needs an empty state, and every network call needs loading and error states.
- **No browser dialogs:** no `alert`, `confirm` or `prompt`. Build any confirmation into the page.

## Deploy

- `firebase.json`: hosting serves `dist/`, with an SPA rewrite to `/index.html`, and points at `firestore.rules`.
- npm scripts:
  - `dev`
  - `build`
  - `test`
  - `emulators`
  - `deploy`, which runs `npm run build && firebase deploy`
- `README.md`: setup, environment variables, how to run it locally, how to deploy.

## Out of scope for v1 (keep in mind, don't build)

Push reminders, the Android/Capacitor wrapper, word-of-the-day suggestions, spaced repetition, a paid tier, and moving the Merriam-Webster look-up into a Cloud Function.
