# AGENTS.md

## Running the App

```bash
npm run start          # Start Expo dev server
npm run ios            # Open in iOS simulator
npm run android        # Open in Android emulator
npm run web            # Open in web browser
npm run lint           # Run ESLint
```

## Important Constraints

- **Requires Expo Dev Client** — not Expo Go. Media library and background audio require a dev build. Run `npx expo prebuild` to generate native folders, then build locally or use EAS.
- `expo-av` does not support lock screen controls. Background audio works; controls do not.
- No arbitrary filesystem scanning — all audio discovery uses `expo-media-library` only.
- Use `@/*` path alias defined in `tsconfig.json`.

## Architecture

- **Routing:** Expo Router file-based routing. Routes live in `app/` directory. Tab routes in `app/(tabs)/`.
- **State:** Two Zustand stores in `stores/`:
  - `usePlayerStore` — playback state, queue, Audio.Sound instance
  - `useLibraryStore` — liked songs, user albums, persisted to filesystem
- **Audio:** All playback via `expo-av` `Audio.Sound`. Configure audio mode once on startup with `staysActiveInBackground: true`.
- **Media:** Use `expo-media-library` for permissions and asset discovery. Requires `localUri` from `getAssetInfoAsync` for playback.

## Conventions

- Dark theme only. All color tokens in `constants/theme.ts` — no hardcoded hex values.
- All errors must show meaningful UI messages. Error categories: `permission_denied`, `asset_unavailable`, `playback_failed`, `store_corrupt`, `unknown`.
- Persistence file: `FileSystem.documentDirectory + 'library-store.json'` with schema: `{ likedSongIds: string[], albums: [...], version: 1 }`

## Testing

- Test on a **physical device** — simulator/emulator does not accurately represent media library behavior.


# Expo Project Agent Notes

## Commands
- Start dev server: `npx expo start` (not `npm start`)
- Lint: `npx expo lint` (uses expo's eslint integration)
- Reset project: `npm run reset-project` (moves app/ to app-example/, creates blank app/)

## Key Conventions
- **Entry point**: `"main": "expo-router/entry"` in package.json
- **File-based routing**: All routes live in `app/` directory
- **Root layout**: `app/_layout.tsx` must include `import 'react-native-reanimated'`
- **Path alias**: Use `@/*` for imports from project root  
  (e.g., `import { useColorScheme } from '@/hooks/use-color-scheme'`)

## Config Notes
- `app.json` experiments: `typedRoutes` and `reactCompiler` are enabled
- Strict TypeScript enabled (`tsconfig.json`)
- New Architecture enabled for iOS/Android

---

## Spec File Rules (SDD)

- All specs MUST be created under `/specs` directory
- Each phase must have its own folder:
  - `specs/phase-1/`
  - `specs/phase-2/`
  - `specs/phase-3/`
  - `specs/phase-4/`
- Spec file must be named exactly: `spec.md`
- Plan and tasks files must follow:
  - `plan.md`
  - `tasks.md`
- No spec files are allowed in the root directory
- Do NOT create files like `SPEC.md` or `spec.txt` anywhere else
- Always create missing folders before writing spec files

## Agent Behavior Rules

- NEVER decide spec file location automatically — always follow `/specs/phase-x/`
- When generating specs, ALWAYS:
  1. Create correct folder structure
  2. Write to `spec.md`
- DO NOT implement code when asked to create a spec
- Follow SDD pipeline strictly:
  - Spec → Clarify → Plan → Tasks → Implement