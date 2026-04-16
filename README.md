# Music Player App

A cross-platform music player app built with Expo Router, featuring local device music library access, playback controls, and personal collections.

## Features

### Core Features
- **Music Library Access** - Browse and play songs from your device's music library
- **Audio Playback** - Full playback controls with play, pause, next, previous, seek
- **Background Playback** - Music continues playing when screen is locked
- **Search & Sort** - Filter songs by title/artist, sort by A-Z, Z-A, Artist, Duration
- **Mini Player** - Quick access controls while browsing

### Personalization
- **Liked Songs** - Heart songs to save them for quick access
- **Custom Albums** - Create, manage, and populate your own albums
- **System Collections** - Auto-generated albums and artists from your music library

### Advanced Playback
- **Queue Management** - View, edit, and clear your playback queue
- **Repeat Modes** - Off, Repeat All, Repeat One
- **Shuffle** - Randomize playback order
- **Song Options** - Play Now, Play Next, Add to Queue

## Project Structure

```
music-player/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   │   ├── songs.tsx      # Songs list tab
│   │   └── library.tsx    # Library tab
│   ├── album/
│   │   └── [id].tsx       # User album detail
│   ├── album-name/
│   │   └── [name].tsx    # System album detail
│   ├── artist/
│   │   └── [name].tsx     # Artist detail
│   ├── liked-songs/
│   │   └── index.tsx      # Liked songs list
│   ├── queue/
│   │   └── index.tsx      # Queue management
│   ├── modal.tsx           # Now Playing modal
│   └── _layout.tsx        # Root layout
│
├── screens/                # Screen components (for reusability)
│   ├── SongListScreen.tsx
│   ├── LibraryScreen.tsx
│   ├── NowPlayingScreen.tsx
│   ├── QueueScreen.tsx
│   ├── LikedSongsScreen.tsx
│   ├── AlbumDetailScreen.tsx
│   ├── ArtistScreen.tsx
│   └── SystemAlbumScreen.tsx
│
├── components/             # Reusable UI components
│   ├── mini-player.tsx
│   ├── song-popup-menu.tsx
│   ├── song-options-menu.tsx
│   └── permission-denied.tsx
│
├── stores/                 # Zustand state management
│   ├── usePlayerStore.ts   # Playback state & queue
│   └── useLibraryStore.ts  # Liked songs, albums, persistence
│
├── services/               # Business logic
│   ├── permission.ts       # Media library permissions
│   └── musicDiscovery.ts   # Song fetching & metadata
│
├── types/                  # TypeScript definitions
│   └── Song.ts
│
├── utils/                  # Helpers
│   ├── colors.ts           # Dark theme colors
│   ├── spacing.ts          # Spacing scale
│   └── theme.ts            # Additional theme tokens
│
└── specs/                  # Phase specifications
    ├── phase-1/           # Foundation & Setup
    ├── phase-2/           # Device Access & Discovery
    ├── phase-3/           # Core Playback
    └── phase-4/           # Personalization & Advanced Features
```

## Implementation Phases

### Phase 1: Foundation & Project Setup
- [x] Project initialization with Expo Router
- [x] Folder structure with `@/*` path alias
- [x] Dark theme design system
- [x] Bottom tab navigation (Songs, Library)
- [x] Modal route for Now Playing
- [x] Zustand stores scaffolded

### Phase 2: Device Access & Music Discovery
- [x] Media library permission handling
- [x] Permission denied UI with settings redirect
- [x] Music discovery with pagination
- [x] Asset metadata normalization
- [x] Song type definition

### Phase 3: Core Playback Experience
- [x] Audio mode configuration (background playback)
- [x] Play/pause/resume controls
- [x] Next/previous track navigation
- [x] Seek bar with position tracking
- [x] Queue initialization on song tap
- [x] Auto-advance on track finish
- [x] Mini player component
- [x] Now Playing modal
- [x] Search & sort functionality

### Phase 4: Personalization & Advanced Features
- [x] Library store persistence (filesystem)
- [x] Liked songs toggle
- [x] Create/delete albums
- [x] Add/remove songs from albums
- [x] System albums (auto-generated)
- [x] System artists
- [x] Repeat modes (off/all/one)
- [x] Shuffle toggle
- [x] Queue actions (Play Now, Play Next, Add to Queue)
- [x] Queue screen (view/edit/clear)
- [x] Song options menu

## Tech Stack

- **Framework**: Expo SDK 53
- **Routing**: Expo Router (file-based)
- **State**: Zustand
- **Audio**: expo-av
- **Media**: expo-media-library
- **Persistence**: expo-file-system
- **Icons**: @expo/vector-icons (MaterialIcons)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- iOS Simulator (macOS) or Android device/emulator

### Installation

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on iOS
npx expo run:ios

# Run on Android
npx expo run:android
```

### Building for Production

**Android APK:**
```bash
cd android
./gradlew assembleRelease
# APK at: app/build/outputs/apk/release/app-release.apk
```

**iOS:**
```bash
npx expo run:ios --configuration Release
```

## Development Notes

### Running on Physical Device

1. Enable Developer Mode on your device
2. Connect via USB and authorize debugging
3. Run `npx expo run:android --device`

### Dev Client

For full functionality (media library + background audio), use a Dev Client build rather than Expo Go:
```bash
npx expo prebuild
npx expo run:android
```


