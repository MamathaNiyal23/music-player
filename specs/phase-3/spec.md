# Phase 3 Spec: Core Playback Experience

## Objective

Deliver the complete music playing experience on both platforms: browse, play, control, search.

## Implementation Strategy

### 1. Audio Mode Configuration

Configure audio mode once on app startup (in root layout or dedicated hook):

```ts
await Audio.setAudioModeAsync({
  staysActiveInBackground: true,    // background audio continues when screen locks
  playsInSilentModeIOS: true,      // plays even when iOS silent switch is on
  shouldDuckAndroid: true,          // lower volume when another app needs audio focus
});
```

### 2. usePlayerStore Enhancement

Expand `usePlayerStore` with full playback state:

```ts
interface PlayerState {
  // Current playback
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;      // milliseconds
  duration: number;       // milliseconds

  // Queue
  queue: Song[];
  queueIndex: number;

  // Actions
  play: (song: Song) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  playSong: (song: Song, queue?: Song[], index?: number) => Promise<void>;

  // Audio.Sound instance (internal)
  sound: Audio.Sound | null;
}
```

**Queue initialization rule:** Tapping a song loads the entire current filtered/sorted list into the queue, starting at the tapped index.

### 3. Playback Engine

- Use `expo-av` `Audio.Sound` for all playback
- Create `Audio.Sound` instance on first play, reuse via `sound.loadAsync(newSource)` for track changes
- Subscribe to playback status via `sound.setOnPlaybackStatusUpdate`:
  - Sync `position`, `duration`, `isPlaying`
  - Auto-advance to next track on finish
- Unload sound (`sound.unloadAsync()`) before loading new track

**Audio interruptions:**
- `shouldDuckAndroid: true` handles Android audio focus automatically
- iOS interruptions handled by `expo-av` when `playsInSilentModeIOS` and `staysActiveInBackground` are set

**Background audio:**
- Enabled via `staysActiveInBackground: true`
- Music continues when screen locks on both platforms
- No lock screen controls (accepted limitation)

### 4. Song List Screen (`app/(tabs)/songs.tsx`)

- Display songs using `FlatList` with `keyExtractor` on `song.id`
- Handle all states:
  - `loading`: ActivityIndicator with "Loading songs..."
  - `empty`: "No songs found" with Retry button
  - `permission_denied`: PermissionDenied component
  - `error`: Error message with Retry
- Pull-to-refresh re-triggers full asset fetch
- Each song item shows: title, artist (subtitle)
- Tap song → `playSong(song, songs, index)`

### 5. Search & Sort

- Search input at top of song list
- Filter by title and artist (case-insensitive)
- Sort options: A-Z, Z-A, by Artist, by Duration
- Both are local component state (not global store)
- Apply search + sort to in-memory song array

### 6. Now Playing Screen (`app/(tabs)/now-playing.tsx`)

Open as modal route.

**Layout:**
- Full-screen modal
- Artwork (large, centered, with placeholder for missing artwork)
- Song title (bold, centered)
- Artist name (subtitle, centered)
- Seek bar (draggable slider)
- Position / Duration labels (formatted as mm:ss)
- Controls: Previous, Play/Pause, Next

**Behavior:**
- All controls bound to `usePlayerStore` actions
- Seek bar updates via `onPlaybackStatusUpdate`
- Dragging seek bar calls `seek(positionMs)`
- Play/Pause icon toggles between play/pause states

### 7. Mini Player (`components/mini-player.tsx`)

- Rendered in root layout (`app/_layout.tsx`)
- Visible on all tab screens, hidden when Now Playing modal is open
- Shows: song title, artist, play/pause button
- Tap anywhere opens Now Playing modal
- Hidden when queue is empty
- Wrapped in `SafeAreaView`

### 8. Navigation Updates

**Root layout (`app/_layout.tsx`):**
- Render Mini Player at bottom (above tab bar)
- Conditionally render based on `currentSong !== null`

**Song list:**
- Add header with search input and sort button
- Add modal link on song tap

---

## Acceptance Criteria

- [ ] Audio mode configured with background playback support
- [ ] usePlayerStore has complete playback state and actions
- [ ] Play/pause/resume works for any song
- [ ] Next/previous track navigation works
- [ ] Seek bar shows current position, dragging seeks
- [ ] Queue initialized when tapping any song
- [ ] Auto-advance to next track on finish
- [ ] Mini player visible when song is playing
- [ ] Mini player hidden when queue is empty
- [ ] Mini player tap opens Now Playing modal
- [ ] Now Playing modal displays artwork, title, artist
- [ ] Now Playing controls functional
- [ ] Search filters song list by title/artist
- [ ] Sort options reorder song list
- [ ] Pull-to-refresh reloads songs
- [ ] npm run lint passes without errors
