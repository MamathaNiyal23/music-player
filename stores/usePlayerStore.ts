import { create } from 'zustand';
import type { Song } from '@/types/Song';

type AudioSound = unknown;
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
  sound: AudioSound | null;
  isLoading: boolean;
  error: string | null;
  permissionStatus: PermissionStatus;
  songs: Song[];
  isLoadingSongs: boolean;

  play: (song?: Song) => void;
  pause: () => void;
  next: () => void;
  previous: () => void;
  seek: (position: number) => void;
  setQueue: (songs: Song[], startIndex?: number) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  setError: (error: string | null) => void;
  setPermissionStatus: (status: PermissionStatus) => void;
  setSongs: (songs: Song[]) => void;
  setLoadingSongs: (isLoading: boolean) => void;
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
  sound: null,
  isLoading: false,
  error: null,
  permissionStatus: 'undetermined',
  songs: [],
  isLoadingSongs: false,

  play: (song) => {
    const { queue, queueIndex } = get();
    if (song) {
      const index = queue.findIndex((s) => s.id === song.id);
      set({ currentSong: song, queueIndex: index >= 0 ? index : queueIndex });
    }
    set({ isPlaying: true });
  },

  pause: () => set({ isPlaying: false }),

  next: () => {
    const { queue, queueIndex, repeatMode } = get();
    if (queue.length === 0) return;

    let nextIndex = queueIndex + 1;
    if (nextIndex >= queue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        return;
      }
    }
    set({ queueIndex: nextIndex, currentSong: queue[nextIndex] });
  },

  previous: () => {
    const { queue, queueIndex, position } = get();
    if (queue.length === 0) return;
    if (position > 3000) {
      set({ position: 0 });
      return;
    }
    const prevIndex = queueIndex > 0 ? queueIndex - 1 : queue.length - 1;
    set({ queueIndex: prevIndex, currentSong: queue[prevIndex] });
  },

  seek: (position) => set({ position }),

  setQueue: (songs, startIndex = 0) =>
    set({ queue: songs, queueIndex: startIndex, currentSong: songs[startIndex] || null }),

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
}));