# Two a Day

A cozy vocabulary café game for a small circle of friends and family. Everyone posts two new words a day. Your words become recipes, and animal guests visit your café to order them as quiz questions. Answer well to earn coins, make friends with guests, and decorate your café.

The full design is in [`SPEC.md`](SPEC.md).

**Stack:** Vite, React and TypeScript, with Firebase (Google sign-in, Cloud Firestore and Hosting). There is no backend server: everything runs in the browser, and the Firestore security rules protect the data. Definitions come from the Merriam-Webster Learner's and Collegiate APIs, with the Free Dictionary API as a fallback. All art is SVG drawn in code.

## Setup

You need Node 24 or newer, and the Firebase CLI (`npm install -g firebase-tools`) for the emulators and for deploying.

```sh
npm install
cp .env.example .env.local   # then fill in the values
```

### Environment variables

Put these in `.env.local`. **Never commit it.** The app reads them only through `import.meta.env.VITE_*`.

| Variable | Where to find it |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase console → Project settings → General → Your apps → SDK setup and configuration |
| `VITE_FIREBASE_AUTH_DOMAIN` | same place |
| `VITE_FIREBASE_PROJECT_ID` | same place |
| `VITE_FIREBASE_STORAGE_BUCKET` | same place |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | same place |
| `VITE_FIREBASE_APP_ID` | same place |
| `VITE_MW_LEARNERS_KEY` | dictionaryapi.com → Your keys (Learner's Dictionary) |
| `VITE_MW_COLLEGIATE_KEY` | dictionaryapi.com → Your keys (Collegiate Dictionary) |

In the Firebase console, turn on **Google** under Authentication → Sign-in method, and add your hosting domain under Authentication → Settings → Authorized domains.

## Running locally

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server at http://localhost:5173. It uses the real Firebase project from `.env.local`. |
| `npm test` | Runs the unit tests (Vitest). |
| `npm run typecheck` | Runs the TypeScript check. |
| `npm run test:rules` | Starts the Firestore emulator and runs the security rules tests against it. |
| `npm run emulators` | Starts the Auth and Firestore emulators on their own. |

While `npm run dev` is running, there are two dev-only pages:

- **`/gallery`** shows every animal, guest and item in the catalog. Use it to check new art.
- **`/preview?frame=390&screen=…`** shows a screen with sample data, in a phone-sized frame, without signing in. The screens are listed at the top of `src/dev/Preview.tsx`, for example `today`, `cafe`, `me`, `shop` and `cafe-book`.

## Testing with pretend players (local mode)

The café only serves words that another member posted and studied **before today**, so a real test needs two people and two days. Local mode skips both. It runs on the Firebase emulators on your own computer, so nothing touches the real data.

1. **Terminal 1:** `npm run emulators`. Keep it running. Everything is wiped when you stop it.
2. **Terminal 2:** `npm run dev:local`, then open http://localhost:5173.
3. **Sign in.** "Continue with Google" opens the emulator's pretend account page. Choose **Add new account**, type an email such as `min@test.com` and a name, and sign in. Make a circle.
4. **Add a second player.** Open a private window and sign in as a second pretend account, for example `yun@test.com`. Join the circle with the invite code.
5. **Post and study as both players,** as you normally would. The dictionary look-ups are real.
6. **Terminal 3:** `npm run local:next-day`. This moves every date in the local data back one day, so it's now "tomorrow". Reload the app and the café has guests. Run it again whenever you want another day to pass, for example to see review guests.

Local mode reads `.env.emulator`, which holds no real keys. The dictionary keys still come from `.env.local`.

## Deploying

```sh
npm run deploy
```

This builds the app (type check, content check and Vite build) and runs `firebase deploy`. That publishes `dist/` to Firebase Hosting and `firestore.rules` to Firestore. The project comes from `.firebaserc`.

## Adding to the catalog

Everything in the game comes from JSON files in `src/content/`. The zod schema in `src/content/schema.ts` validates them during `npm test` and `npm run build`. If something is wrong, the error message names the entry and the field.

### Add an item

Add one line to `src/content/items.json`:

```json
{ "id": "paris-rose-vase", "name": "Rose vase", "kind": "furniture", "slot": "shelf", "theme": "paris", "rarity": "common", "price": 45, "art": { "shape": "vase", "palette": { "c": "#E9A8B8" } }, "brings": "coco" }
```

- **`id`**: unique. Start it with the theme, for example `paris-…`.
- **`name`**: up to 24 characters, in sentence case.
- **`kind`**: `furniture`, `hat`, `clothes` or `extra`.
- **`slot`**: furniture only. One of `wall-left`, `wall-right`, `shelf`, `counter`, `floor-left`, `floor-right`, `window` or `ceiling`.
- **`rarity` and `price`**:

  | Rarity | Price |
  | --- | --- |
  | `common` | 30–80 |
  | `rare` | 120–250 |
  | `unique` (One of a kind) | 400–600 |

- **`art.shape`**: must be a shape listed in `src/art/registry.ts`.
- **`art.palette`** (optional): overrides the theme's colors. `a` is the main color, `b` the second, `c` the accent and `d` the light color. Leave out any you don't need.
- **`brings`** (optional): the guest this item invites.

### Add a guest

Add one entry to `src/content/guests.json`:

```json
{ "id": "coco", "name": "Coco", "animal": "poodle", "theme": "paris", "rare": false,
  "likes": ["paris-rose-vase", "paris-macaron-tower"], "hint": "Likes roses",
  "bio": "Coco has her hair done every morning before coffee.",
  "outfit": { "hat": "paris-pink-bow", "extra": "paris-silk-scarf", "color": "#E9A8B8" } }
```

- **`name`**: up to 16 characters.
- **`hint`**: up to 32 characters. It shows in the guest book before you meet the guest.
- **`bio`**: up to 120 characters.
- **`animal`**: must be in `ANIMALS` in `src/art/registry.ts`.
- **`likes`**: a list of item ids. You can also use `"theme:<id>"` to mean anything from that theme.
- **`outfit`**: item ids of the right kind, plus a `color` that is always required.
- **Basic guests** always visit. Other guests visit only when your café has something they like.
- **Rare guests** (`"rare": true`) need a `unique` item that `brings` them, and they must like that item.

### Add a theme

1. Add the theme to `src/content/themes.json` with four colors.
2. In the guest book, the theme's filter chip shows the first word of its name, so pick a name whose first word reads well alone.
3. Update the target counts in `src/content/catalog.test.ts`.

### New art

- **New furniture shape:** add its name to `FURNITURE_SHAPES` in `src/art/registry.ts` and draw it in `src/art/Furniture.tsx`, in a 100×100 box.
- **New hat, clothes or extra:** add it to the matching list in the registry and draw it in `src/art/outfits.tsx`.
- **New animal:** add it to `ANIMALS` and draw its colors, ears and face in `src/art/animals.tsx`.
- Keep the art flat: no gradients, outlines 2px or thinner, dot eyes and blush. Then check the result on `/gallery`.

## Word bank

`src/content/wordbank.json` holds the wrong answers for quizzes. It is built from WordNet 3.0 and SCOWL, whose licenses are in `src/content/`. To rebuild it, run `npm run build:wordbank`. You rarely need to.
