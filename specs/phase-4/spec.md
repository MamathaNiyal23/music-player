# Phase 4 Spec: Personalization & Advanced Features

## Objective

Enhance user experience with persistence, likes, albums, and advanced playback controls — consistent across both platforms.

## Implementation Strategy

### 1. Library Store (Persistence)

Expand `useLibraryStore` with persistence layer:

```ts
interface LibraryState {
  likedSongIds: string[];
  albums: Album[];
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  load: () => Promise<void>;
  save: () => Promise<void>;
  toggleLike: (songId: string) => void;
  isLiked: (songId: string) => boolean;
  createAlbum: (name: string) => void;
  renameAlbum: (albumId: string, name: string) => void;
  deleteAlbum: (albumId: string) => void;
  addSongToAlbum: (albumId: string, songId: string) => void;
  removeSongFromAlbum: (albumId: string, songId: string) => void;
}
```

**Persistence:**
- File location: `FileSystem.documentDirectory + 'library-store.json'`
- Schema: `{ likedSongIds: string[], albums: Album[], version: 1 }`
- Load on app startup (in `_layout.tsx` or store initialization)
- Save on every mutation
- Missing file → initialize with defaults
- Corrupt file → log error, reset to defaults

### 2. Library Screen (`app/(tabs)/library.tsx`)

Restructure Library tab with sections:

**Sections:**
- **Liked Songs** — link to liked songs screen
- **Albums** — user-created albums with create button
- **Artists** — auto-generated from song metadata
- **Albums (by song.album)** — auto-generated from song metadata

**Create Album:**
- FAB or "+" button to create new album
- Modal with text input for album name
- Generates UUID, saves to store

### 3. Liked Songs Screen (`app/(tabs)/liked-songs.tsx`)

- Display liked songs using `FlatList`
- Same song row component as main songs list
- Tap song → play song (loads liked songs as queue)
- Show empty state if no liked songs
- Heart icon toggle on each row (filled if liked)

### 4. Album Detail Screen (`app/album/[id].tsx`)

**Layout:**
- Header with album name, song count, play all button
- FlatList of songs in album
- Remove song action (swipe or long-press menu)

**Actions:**
- Play all: plays entire album as queue
- Shuffle all: plays album shuffled
- Remove song: removes from album, updates store

### 5. Artist Screen (`app/artist/[name].tsx`)

**Layout:**
- Header with artist name, song count
- FlatList of songs by this artist

### 6. Song Options Menu

Add song options via long-press or "..." button:

**Options:**
- Play Now
- Play Next (inserts after current)
- Add to Queue (appends)
- Add to Album (shows album picker)
- Like/Unlike
- Remove from Album (if in album context)

### 7. Now Playing Screen Updates

Add to Now Playing modal:
- Like/Unlike button with heart icon
- Queue icon to show/edit queue

### 8. Advanced Playback Modes (usePlayerStore)

**Repeat modes:** `off` → `repeat-all` → `repeat-one`
- Button in Now Playing cycles through modes
- Visual indicator for current mode

**Shuffle:**
- Toggle button in Now Playing
- When enabled, shuffle remaining queue on next track
- Store original order, restore when disabled

**Queue actions:**
- `playNow(song)` — replaces queue with song at index 0
- `playNext(song)` — inserts after current song
- `addToQueue(song)` — appends to end of queue

### 9. Mini Player Updates

Add quick actions to mini player:
- Double-tap to toggle like on current song

### 10. Error Handling

Handle error categories:
- `store_corrupt` — show error state with option to reset
- `unknown` — generic error with retry option

---

## File Structure

```
app/
├── (tabs)/
│   ├── library.tsx          # Library tab with sections
│   ├── liked-songs.tsx      # Liked songs list
│   └── songs.tsx            # Song list (updated)
├── album/
│   └── [id].tsx             # Album detail screen
├── artist/
│   └── [name].tsx           # Artist songs screen
└── modal.tsx                # Now Playing (updated)

components/
├── song-row.tsx             # Reusable song row with options
├── song-options-modal.tsx   # Song options bottom sheet
├── album-card.tsx           # Album card for library
├── create-album-modal.tsx   # Create album dialog
└── section-header.tsx        # Library section headers

stores/
├── usePlayerStore.ts         # Updated with queue actions
└── useLibraryStore.ts        # Updated with persistence

services/
└── persistence.ts            # File load/save helpers
```

---

## Acceptance Criteria

- [ ] Library store persists to filesystem
- [ ] Library store loads on app startup
- [ ] Liked songs toggle works everywhere
- [ ] Liked songs screen shows all liked songs
- [ ] Create new album with name
- [ ] Rename album
- [ ] Delete album with confirmation
- [ ] Add song to album
- [ ] Remove song from album
- [ ] Album detail screen shows songs
- [ ] Artist screen shows songs by artist
- [ ] Song options menu with all actions
- [ ] Play Now replaces queue
- [ ] Play Next inserts after current
- [ ] Add to Queue appends to end
- [ ] Repeat mode cycles off → all → one
- [ ] Shuffle toggles and shuffles queue
- [ ] npm run lint passes without errors
