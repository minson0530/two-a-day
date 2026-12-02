# Two a Day

A shared vocabulary web app for small "circles" of friends and family. The full spec is in `SPEC.md`; read it before starting any task.

## Stack
Vite, React and TypeScript, with Firebase Auth (Google), Cloud Firestore and Firebase Hosting. Definitions come from the Merriam-Webster Learner's and Collegiate APIs, with the Free Dictionary API as a fallback.

## Commands
- `npm run dev`: local dev server.
- `npm test`: Vitest unit tests.
- `npm run emulators`: Firestore and Auth emulators, used for the rules tests.
- `npm run deploy`: build, then `firebase deploy`. **Only run this when I ask.**

## Rules for working in this repo
- Never commit `.env.local` or any API key. Read the config only through `import.meta.env.VITE_*`.
- Work in small steps. After each step, run the tests and the type check, then commit with a clear message.
- Any change to `firestore.rules` needs a matching emulator test.
- Don't touch the Firebase console or the Merriam-Webster account. If something needs to be done there, tell me the exact step.
- Ask before adding a dependency the spec doesn't mention.
- Keep components small. Put Firestore access in `src/lib/db.ts` and dictionary access in `src/lib/dictionary.ts`, not inside components.
- Write UI text in plain, friendly English with sentence-case labels.
- Don't add `Co-Authored-By` lines or any other Claude/AI attribution to commit messages or pull requests.
