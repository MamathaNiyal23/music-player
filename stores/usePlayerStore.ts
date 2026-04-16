import { create } from 'zustand';
import { Audio, type AVPlaybackStatus } from 'expo-av';
import type { Song } from '@/types/Song';

type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'undetermined';

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  queue: Song[];
  queueIndex: number;
  repeatMode: 'off' | 'all' | 'one';
  isShuffled: boolean;
  isLoading: boolean;
  error: string | null;
  permissionStatus: PermissionStatus;
  songs: Song[];
  isLoadingSongs: boolean;
  sound: Audio.Sound | null;

  playSong: (song: Song, queue?: Song[], index?: number) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  setQueue: (songs: Song[], startIndex?: number) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  setError: (error: string | null) => void;
  setPermissionStatus: (status: PermissionStatus) => void;
  setSongs: (songs: Song[]) => void;
  setLoadingSongs: (isLoading: boolean) => void;
  unloadSound: () => Promise<void>;
}

async function loadAndPlaySound(sound: Audio.Sound, uri: string): Promise<void> {
  await sound.unloadAsync();
  await sound.loadAsync({ uri });
  await sound.playAsync();
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  queue: [],
  queueIndex: 0,
  repeatMode: 'off',
  isShuffled: false,
  isLoading: false,
  error: null,
  permissionStatus: 'undetermined',
  songs: [],
  isLoadingSongs: false,
  sound: null,

  playSong: async (song: Song, queue?: Song[], index?: number) => {
    const state = get();
    set({ isLoading: true, error: null });

    try {
      let { sound: currentSound } = state;

      if (!currentSound) {
        const { sound } = await Audio.Sound.createAsync({ uri: song.uri });
        currentSound = sound;
        set({ sound: currentSound });

        currentSound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (!status.isLoaded) return;

          set({
            isPlaying: status.isPlaying,
            position: status.positionMillis,
            duration: status.durationMillis || 0,
          });

          if (status.didJustFinish && !status.isLooping) {
            get().next();
          }
        });
      } else {
        await loadAndPlaySound(currentSound, song.uri);
      }

      if (queue) {
        set({
          queue,
          queueIndex: index ?? queue.findIndex((s) => s.id === song.id),
          currentSong: song,
          isLoading: false,
        });
      } else {
        set({ currentSong: song, isLoading: false });
      }
    } catch (err) {
      set({ error: 'playback_failed', isLoading: false });
    }
  },

  play: async () => {
    const { sound, isPlaying } = get();
    if (sound && !isPlaying) {
      await sound.playAsync();
    }
  },

  pause: async () => {
    const { sound, isPlaying } = get();
    if (sound && isPlaying) {
      await sound.pauseAsync();
    }
  },

  togglePlayPause: async () => {
    const { sound, isPlaying, play, pause } = get();
    if (!sound) return;
    if (isPlaying) {
      await pause();
    } else {
      await play();
    }
  },

  next: async () => {
    const { queue, queueIndex, repeatMode, sound: currentSound, currentSong } = get();

    if (queue.length === 0 || !currentSound) return;

    let nextIndex = queueIndex + 1;

    if (nextIndex >= queue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        await currentSound.stopAsync();
        set({ isPlaying: false, position: 0 });
        return;
      }
    }

    const nextSong = queue[nextIndex];
    set({ currentSong: nextSong, queueIndex: nextIndex });

    try {
      await loadAndPlaySound(currentSound, nextSong.uri);
    } catch (err) {
      set({ error: 'playback_failed' });
    }
  },

  previous: async () => {
    const { queue, queueIndex, position, sound: currentSound } = get();

    if (queue.length === 0 || !currentSound) return;

    if (position > 3000) {
      await currentSound.setPositionAsync(0);
      set({ position: 0 });
      return;
    }

    const prevIndex = queueIndex > 0 ? queueIndex - 1 : queue.length - 1;
    const prevSong = queue[prevIndex];
    set({ currentSong: prevSong, queueIndex: prevIndex });

    try {
      await loadAndPlaySound(currentSound, prevSong.uri);
    } catch (err) {
      set({ error: 'playback_failed' });
    }
  },

  seek: async (positionMs: number) => {
    const { sound } = get();
    if (sound) {
      await sound.setPositionAsync(positionMs);
      set({ position: positionMs });
    }
  },

  setQueue: (songs, startIndex = 0) => {
    set({ queue: songs, queueIndex: startIndex, currentSong: songs[startIndex] || null });
  },

  toggleRepeat: () =>
    set((state) => {
      const modes: PlayerState['repeatMode'][] = ['off', 'all', 'one'];
      const currentIndex = modes.indexOf(state.repeatMode);
      return { repeatMode: modes[(currentIndex + 1) % modes.length] };
    }),

  toggleShuffle: () => set((state) => ({ isShuffled: !state.isShuffled })),

  setError: (error) => set({ error }),

  setPermissionStatus: (status) => set({ permissionStatus: status }),

  setSongs: (songs) => set({ songs }),

  setLoadingSongs: (isLoading) => set({ isLoadingSongs: isLoading }),

  unloadSound: async () => {
    const { sound } = get();
    if (sound) {
      await sound.unloadAsync();
      set({ sound: null });
    }
  },
}));
