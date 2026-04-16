import { useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { usePlayerStore } from '@/stores/usePlayerStore';
import type { Song } from '@/types/Song';

function formatDuration(ms: number): string {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function QueueScreen() {
  const { queue, queueIndex, currentSong, playSong, removeFromQueue, clearQueue } = usePlayerStore();

  const handleSongPress = useCallback(
    (song: Song, index: number) => { playSong(song, queue, index); },
    [playSong, queue]
  );

  const handleRemove = useCallback((index: number) => { removeFromQueue(index); }, [removeFromQueue]);

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => {
      const isCurrentSong = index === queueIndex;
      return (
        <Pressable
          style={[styles.songItem, isCurrentSong && styles.currentSongItem]}
          onPress={() => handleSongPress(item, index)}>
          <View style={styles.songInfo}>
            {isCurrentSong && (
              <MaterialIcons name="equalizer" size={16} color={Colors.primary} style={styles.nowPlayingIcon} />
            )}
            <View style={styles.songDetails}>
              <Text style={[styles.songTitle, isCurrentSong && styles.currentSongText]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.songArtist}>
                {item.artist} • {formatDuration(item.duration)}
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => handleRemove(index)} style={styles.removeButton}>
            <MaterialIcons name="close" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </Pressable>
      );
    },
    [handleSongPress, handleRemove, queueIndex]
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Queue</Text>
        {queue.length > 1 && (
          <TouchableOpacity onPress={clearQueue} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {currentSong && (
        <View style={styles.nowPlayingSection}>
          <View style={styles.nowPlayingHeader}>
            <MaterialIcons name="headphones" size={16} color={Colors.primary} />
            <Text style={styles.nowPlayingLabel}>Now Playing</Text>
          </View>
          <View style={styles.nowPlayingItem}>
            <MaterialIcons name="music-note" size={20} color={Colors.primary} />
            <View style={styles.nowPlayingInfo}>
              <Text style={styles.nowPlayingTitle} numberOfLines={1}>{currentSong.title}</Text>
              <Text style={styles.nowPlayingArtist} numberOfLines={1}>{currentSong.artist}</Text>
            </View>
          </View>
        </View>
      )}

      <FlatList
        data={queue}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderSong}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="queue-music" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>Queue is empty</Text>
            <Text style={styles.emptySubtext}>Add songs to your queue from the songs list</Text>
          </View>
        }
        ListHeaderComponent={
          queue.length > 0 ? (
            <View style={styles.upNextHeader}>
              <Text style={styles.upNextLabel}>Up Next ({queue.length - (queueIndex + 1)} songs)</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.text },
  clearButton: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md },
  clearButtonText: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  nowPlayingSection: {
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.divider, backgroundColor: Colors.surfaceVariant,
  },
  nowPlayingHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  nowPlayingLabel: {
    fontSize: 12, color: Colors.primary, fontWeight: '600', marginLeft: Spacing.xs,
    textTransform: 'uppercase', letterSpacing: 1,
  },
  nowPlayingItem: { flexDirection: 'row', alignItems: 'center' },
  nowPlayingInfo: { marginLeft: Spacing.md, flex: 1 },
  nowPlayingTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  nowPlayingArtist: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  upNextHeader: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  upNextLabel: {
    fontSize: 12, color: Colors.textSecondary, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 1,
  },
  list: { paddingBottom: Spacing.xl },
  songItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md },
  currentSongItem: { backgroundColor: Colors.surfaceVariant },
  songInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  nowPlayingIcon: { marginRight: Spacing.sm },
  songDetails: { flex: 1 },
  songTitle: { fontSize: 15, fontWeight: '500', color: Colors.text },
  currentSongText: { color: Colors.primary },
  songArtist: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  removeButton: { padding: Spacing.xs, marginLeft: Spacing.sm },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl * 2 },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg },
  emptySubtext: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.sm, textAlign: 'center' },
});
