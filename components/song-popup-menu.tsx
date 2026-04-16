import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import type { Song } from '@/types/Song';

interface SongPopupMenuProps {
  song: Song;
  onClose: () => void;
  anchorPosition: { x: number; y: number };
}

export function SongPopupMenu({ song, onClose, anchorPosition }: SongPopupMenuProps) {
  const { playNow, addToQueue, playNext } = usePlayerStore();
  const { toggleLike, isLiked } = useLibraryStore();

  const isCurrentSongLiked = isLiked(song.id);

  const handlePlayNow = () => {
    playNow(song);
    onClose();
  };

  const handlePlayNext = () => {
    playNext(song);
    onClose();
  };

  const handleAddToQueue = () => {
    addToQueue(song);
    onClose();
  };

  const handleToggleLike = () => {
    toggleLike(song.id);
    onClose();
  };

  return (
    <>
      <Pressable style={styles.overlay} onPress={onClose} />
      <View style={[styles.menu, { top: Math.min(anchorPosition.y, 500) }]}>
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {song.title}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {song.artist}
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionItem} onPress={handlePlayNow}>
            <MaterialIcons name="play-arrow" size={20} color={Colors.text} />
            <Text style={styles.actionText}>Play Now</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={handlePlayNext}>
            <MaterialIcons name="queue-play-next" size={20} color={Colors.text} />
            <Text style={styles.actionText}>Play Next</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={handleAddToQueue}>
            <MaterialIcons name="playlist-add" size={20} color={Colors.text} />
            <Text style={styles.actionText}>Add to Queue</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={handleToggleLike}>
            <MaterialIcons
              name={isCurrentSongLiked ? 'favorite' : 'favorite-border'}
              size={20}
              color={isCurrentSongLiked ? Colors.error : Colors.text}
            />
            <Text style={[styles.actionText, isCurrentSongLiked && styles.likedText]}>
              {isCurrentSongLiked ? 'Unlike' : 'Like'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  menu: {
    position: 'absolute',
    left: 60,
    right: 20,
    backgroundColor: Colors.surface,
    borderRadius: Spacing.sm,
    paddingVertical: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  songInfo: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: Spacing.xs,
  },
  songTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  songArtist: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  actions: {
    paddingVertical: Spacing.xs,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  actionText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: Spacing.md,
  },
  likedText: {
    color: Colors.error,
  },
});
