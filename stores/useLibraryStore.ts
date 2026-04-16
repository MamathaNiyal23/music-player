import { create } from 'zustand';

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

  toggleLike: (songId: string) => void;
  isLiked: (songId: string) => boolean;
  createAlbum: (name: string) => void;
  deleteAlbum: (albumId: string) => void;
  renameAlbum: (albumId: string, name: string) => void;
  addSongToAlbum: (albumId: string, songId: string) => void;
  removeSongFromAlbum: (albumId: string, songId: string) => void;
  setLoaded: (isLoaded: boolean) => void;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  likedSongIds: [],
  albums: [],
  isLoaded: false,

  toggleLike: (songId) =>
    set((state) => {
      const isLiked = state.likedSongIds.includes(songId);
      return {
        likedSongIds: isLiked
          ? state.likedSongIds.filter((id) => id !== songId)
          : [...state.likedSongIds, songId],
      };
    }),

  isLiked: (songId) => get().likedSongIds.includes(songId),

  createAlbum: (name) =>
    set((state) => ({
      albums: [
        ...state.albums,
        {
          id: crypto.randomUUID(),
          name,
          songIds: [],
          createdAt: new Date().toISOString(),
        },
      ],
    })),

  deleteAlbum: (albumId) =>
    set((state) => ({
      albums: state.albums.filter((a) => a.id !== albumId),
    })),

  renameAlbum: (albumId, name) =>
    set((state) => ({
      albums: state.albums.map((a) => (a.id === albumId ? { ...a, name } : a)),
    })),

  addSongToAlbum: (albumId, songId) =>
    set((state) => ({
      albums: state.albums.map((a) =>
        a.id === albumId && !a.songIds.includes(songId)
          ? { ...a, songIds: [...a.songIds, songId] }
          : a
      ),
    })),

  removeSongFromAlbum: (albumId, songId) =>
    set((state) => ({
      albums: state.albums.map((a) =>
        a.id === albumId ? { ...a, songIds: a.songIds.filter((id) => id !== songId) } : a
      ),
    })),

  setLoaded: (isLoaded) => set({ isLoaded }),
}));