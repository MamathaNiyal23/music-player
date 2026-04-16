# Phase 2 Spec: Device Access & Music Discovery

## Objective

Request media permissions and build the music dataset using `expo-media-library` consistently on both platforms.

## Implementation Strategy

### 1. Permission Service

- Use `MediaLibrary.requestPermissionsAsync()` from `expo-media-library` — works identically on iOS and Android
- Map all permission states: `granted`, `denied`, `blocked`, `undetermined`
- `blocked` (user has permanently denied) → call `Linking.openSettings()` to send user to system settings
- Re-check permission state when app returns to foreground using `AppState` listener
- Permission state stored in `usePlayerStore`

### 2. Permission Denied UI

- When permission is `denied` or `blocked`, show a dedicated full-screen empty state
- Empty state includes: icon, explanation text, and a CTA button ("Open Settings" or "Grant Access")
- This is not an error — it is a standard UI state

### 3. Music Discovery Service

- Use `MediaLibrary.getAssetsAsync({ mediaType: MediaLibrary.MediaType.audio })` — works on both platforms
- Paginate using `after` cursor until `hasNextPage` is false — do not assume all assets fit in one call
- For each asset, call `MediaLibrary.getAssetInfoAsync(asset)` to retrieve `localUri` (`file://` path) — this is required because `expo-av` cannot play the raw asset URI directly; it needs `localUri`
- Filter out non-music assets by duration: skip assets under 30 seconds (voice memos, ringtones, notification sounds)
- Normalise all metadata fields:
  - Missing `title` → fall back to filename (strip path and extension)
  - Missing `artist` → fall back to `"Unknown Artist"`
  - Missing `album` → fall back to `"Unknown Album"`
- Deduplicate by `localUri`
- Return typed `Song[]` array

### 4. Data Modeling

- Define `Song` type in `types/Song.ts`:
  ```ts
  type Song = {
    id: string;        // asset.id from expo-media-library
    title: string;
    artist: string;
    album: string;
    duration: number;  // milliseconds
    uri: string;       // localUri (file://) — safe for expo-av playback
    artwork?: string;  // asset URI for artwork, optional
  }
  ```
- `uri` is always a `file://` path by the time it reaches the store — the `ph://` → `localUri` conversion happens inside the discovery service, never downstream
- All downstream code imports from `types/Song.ts` — no local type redefinitions

---

## Acceptance Criteria

- [ ] Permission request triggers on app launch
- [ ] Permission state maps to all 4 states (granted, denied, blocked, undetermined)
- [ ] "blocked" state opens system settings via `Linking.openSettings()`
- [ ] Permission state re-checks on app foreground
- [ ] Permission denied UI shows full-screen state with CTA button
- [ ] Music discovery fetches all audio assets via pagination
- [ ] `localUri` retrieved for each asset via `getAssetInfoAsync`
- [ ] Assets under 30 seconds filtered out
- [ ] Missing metadata fields fall back to defaults
- [ ] Songs deduplicated by `localUri`
- [ ] Song type in `types/Song.ts` matches spec
- [ ] `npm run lint` passes without errors