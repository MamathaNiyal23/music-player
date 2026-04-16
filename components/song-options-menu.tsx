import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import type { Song } from '@/types/Song';

interface SongOptionsMenuProps {
  song: Song | null;
  visible: boolean;
  onClose: () => void;
  onPlayNext?: () => void;
  onAddToQueue?: () => void;
}

export function SongOptionsMenu({
  song,
  visible,
  onClose,
  onPlayNext,
  onAddToQueue,
}: SongOptionsMenuProps) {
  const { playNow, addToQueue, playNext } = usePlayerStore();
  const { toggleLike, isLiked } = useLibraryStore();

  if (!song) return null;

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
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.menu}>
          <View style={styles.header}>
            <View style={styles.songInfo}>
              <Text style={styles.songTitle} numberOfLines={1}>
                {song.title}
              </Text>
              <Text style={styles.songArtist} numberOfLines={1}>
                {song.artist}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionItem} onPress={handlePlayNow}>
              <MaterialIcons name="play-arrow" size={24} color={Colors.text} />
              <Text style={styles.actionText}>Play Now</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handlePlayNext}>
              <MaterialIcons name="queue-play-next" size={24} color={Colors.text} />
              <Text style={styles.actionText}>Play Next</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleAddToQueue}>
              <MaterialIcons name="playlist-add" size={24} color={Colors.text} />
              <Text style={styles.actionText}>Add to Queue</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.actionItem} onPress={handleToggleLike}>
              <MaterialIcons
                name={isCurrentSongLiked ? 'favorite' : 'favorite-border'}
                size={24}
                color={isCurrentSongLiked ? Colors.error : Colors.text}
              />
              <Text style={styles.actionText}>
                {isCurrentSongLiked ? 'Unlike' : 'Like'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  menu: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Spacing.lg,
    borderTopRightRadius: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  songInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  songArtist: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  actions: {
    paddingTop: Spacing.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  actionText: {
    fontSize: 16,
    color: Colors.text,
    marginLeft: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
    marginHorizontal: Spacing.base,
  },
});
