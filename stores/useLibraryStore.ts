import { create } from 'zustand';
import { documentDirectory, getInfoAsync, readAsStringAsync, writeAsStringAsync } from 'expo-file-system/legacy';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface Album {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
}

interface LibraryState {
  likedSongIds: string[];
  albums: Album[];
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;

  load: () => Promise<void>;
  save: () => Promise<void>;
  toggleLike: (songId: string) => void;
  isLiked: (songId: string) => boolean;
  createAlbum: (name: string) => void;
  deleteAlbum: (albumId: string) => void;
  renameAlbum: (albumId: string, name: string) => void;
  addSongToAlbum: (albumId: string, songId: string) => void;
  removeSongFromAlbum: (albumId: string, songId: string) => void;
  setLoaded: (isLoaded: boolean) => void;
}

const STORAGE_FILE = `${documentDirectory}library-store.json`;
const STORAGE_VERSION = 1;

interface StorageSchema {
  likedSongIds: string[];
  albums: Album[];
  version: number;
}

async function saveToStorage(state: { likedSongIds: string[]; albums: Album[] }): Promise<void> {
  try {
    const data: StorageSchema = {
      likedSongIds: state.likedSongIds,
      albums: state.albums,
      version: STORAGE_VERSION,
    };
    await writeAsStringAsync(STORAGE_FILE, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save library store:', error);
  }
}

async function loadFromStorage(): Promise<{ likedSongIds: string[]; albums: Album[] } | null> {
  try {
    const fileInfo = await getInfoAsync(STORAGE_FILE);
    if (!fileInfo.exists) {
      return null;
    }
    const content = await readAsStringAsync(STORAGE_FILE);
    const data: StorageSchema = JSON.parse(content);

    if (data.version !== STORAGE_VERSION) {
      console.warn('Storage version mismatch, resetting to defaults');
      return null;
    }

    return {
      likedSongIds: data.likedSongIds || [],
      albums: data.albums || [],
    };
  } catch (error) {
    console.error('Failed to load library store:', error);
    return null;
  }
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  likedSongIds: [],
  albums: [],
  isLoaded: false,
  isLoading: false,
  error: null,

  load: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await loadFromStorage();
      if (data) {
        set({
          likedSongIds: data.likedSongIds,
          albums: data.albums,
          isLoaded: true,
          isLoading: false,
        });
      } else {
        set({ isLoaded: true, isLoading: false });
      }
    } catch (error) {
      console.error('Library store load error:', error);
      set({ error: 'store_corrupt', isLoading: false, isLoaded: true });
    }
  },

  save: async () => {
    const { likedSongIds, albums } = get();
    await saveToStorage({ likedSongIds, albums });
  },

  toggleLike: (songId) => {
    set((state) => {
      const isLiked = state.likedSongIds.includes(songId);
      const newLikedSongIds = isLiked
        ? state.likedSongIds.filter((id) => id !== songId)
        : [...state.likedSongIds, songId];

      saveToStorage({ likedSongIds: newLikedSongIds, albums: state.albums });
      return { likedSongIds: newLikedSongIds };
    });
  },

  isLiked: (songId) => get().likedSongIds.includes(songId),

  createAlbum: (name) => {
    set((state) => {
      const newAlbums = [
        ...state.albums,
        {
          id: generateUUID(),
          name,
          songIds: [],
          createdAt: new Date().toISOString(),
        },
      ];
      saveToStorage({ likedSongIds: state.likedSongIds, albums: newAlbums });
      return { albums: newAlbums };
    });
  },

  deleteAlbum: (albumId) => {
    set((state) => {
      const newAlbums = state.albums.filter((a) => a.id !== albumId);
      saveToStorage({ likedSongIds: state.likedSongIds, albums: newAlbums });
      return { albums: newAlbums };
    });
  },

  renameAlbum: (albumId, name) => {
    set((state) => {
      const newAlbums = state.albums.map((a) => (a.id === albumId ? { ...a, name } : a));
      saveToStorage({ likedSongIds: state.likedSongIds, albums: newAlbums });
      return { albums: newAlbums };
    });
  },

  addSongToAlbum: (albumId, songId) => {
    set((state) => {
      const newAlbums = state.albums.map((a) =>
        a.id === albumId && !a.songIds.includes(songId)
          ? { ...a, songIds: [...a.songIds, songId] }
          : a
      );
      saveToStorage({ likedSongIds: state.likedSongIds, albums: newAlbums });
      return { albums: newAlbums };
    });
  },

  removeSongFromAlbum: (albumId, songId) => {
    set((state) => {
      const newAlbums = state.albums.map((a) =>
        a.id === albumId ? { ...a, songIds: a.songIds.filter((id) => id !== songId) } : a
      );
      saveToStorage({ likedSongIds: state.likedSongIds, albums: newAlbums });
      return { albums: newAlbums };
    });
  },

  setLoaded: (isLoaded) => set({ isLoaded }),
}));
