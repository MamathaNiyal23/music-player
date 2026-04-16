# Phase 1 Spec: Foundation & Project Setup

## Objective

Establish the base structure, environment, and shared foundations that all future phases build on — for both iOS and Android.

## Implementation Strategy

### 1. Project Initialization

- Scaffold with `npx create-expo-app@latest`
- Configure folder structure
- Setup `@/*` path alias in `tsconfig.json` and `babel.config.js`

### 2. Core Architecture Setup

Define base folders:

- `services/` — business logic
- `utils/` — pure helpers (colors, typography, spacing, formatters)
- `types/` — shared TypeScript interfaces
- `components/` — reusable UI components
- `screens/` — full screen components
- `stores/` — Zustand store definitions
- `hooks/` — custom React hooks

### 3. Design System Foundation

- Create `utils/colors.ts` with full dark theme colour tokens
- Create `utils/typography.ts` with font size and weight scale
- Create `utils/spacing.ts` with spacing scale
- No screen should hardcode a colour, size, or spacing value

### 4. Navigation Shell

- Setup Expo Router file-based routing
- Configure bottom tab navigator (`Songs`, `Library`)
- Configure modal route for Now Playing
- Create placeholder screens for all routes

### 5. Store Scaffolding

- Create `usePlayerStore` with initial shape (empty — no logic yet)
- Create `useLibraryStore` with initial shape (empty — no logic yet)
- Both stores wired into the app but not yet functional

### 6. Native Platform Configuration

Both platforms are configured via `app.json` only — no manual edits to `AndroidManifest.xml` or `Info.plist`.

**Android (`app.json`):**

- Add `expo-media-library` plugin with `READ_EXTERNAL_STORAGE` and `READ_MEDIA_AUDIO` permissions
- Set `android.useNextNotificationsApi: true`

**iOS (`app.json`):**

- Add `NSPhotoLibraryUsageDescription` and `NSAppleMusicUsageDescription` via `infoPlist`
- Add `UIBackgroundModes: ["audio"]` via `infoPlist` for background playback

**Both:**

- Add `expo-av` plugin with `microphonePermission: false`
- All plugin configuration lives in `app.json` — regenerate native folders with `npx expo prebuild` when changed

---

## Acceptance Criteria

- [ ] Project runs with `npx expo start`
- [ ] `@/*` alias works in imports
- [ ] All base folders exist with placeholder files or valid exports
- [ ] Dark theme colors defined, no hardcoded hex values in UI
- [ ] Bottom tabs navigate between Songs and Library
- [ ] Now Playing opens as modal
- [ ] Zustand stores are created and imported in app layout
- [ ] iOS builds with background audio permission
- [ ] Android builds with media permissions
- [ ] `npm run lint` passes without errors