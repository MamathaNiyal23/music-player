import { useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Pressable } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { formatListSummary } from '@/utils/formatSummary';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import type { Song } from '@/types/Song';

export default function LikedSongsScreen() {
  const { songs, playSong } = usePlayerStore();
  const { likedSongIds, toggleLike } = useLibraryStore();

  const likedSongs = useMemo(() => songs.filter((song) => likedSongIds.includes(song.id)), [songs, likedSongIds]);

  const handleSongPress = useCallback((song: Song, index: number) => { playSong(song, likedSongs, index); }, [playSong, likedSongs]);

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => (
      <Pressable style={styles.songItem} onPress={() => handleSongPress(item, index)}>
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{item.artist}</Text>
        </View>
        <TouchableOpacity style={styles.likeButton} onPress={() => toggleLike(item.id)}>
          <MaterialIcons name="favorite" size={20} color={Colors.error} />
        </TouchableOpacity>
      </Pressable>
    ),
    [handleSongPress, toggleLike]
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Liked Songs' }} />
      <View style={styles.info}>
        <Text style={styles.infoText}>{formatListSummary(likedSongs)}</Text>
      </View>
      <FlatList
        data={likedSongs}
        keyExtractor={(item) => item.id}
        renderItem={renderSong}
        contentContainerStyle={[styles.list, likedSongs.length === 0 && styles.emptyList]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="favorite-border" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No liked songs yet</Text>
            <Text style={styles.emptySubtext}>Tap the heart icon on any song to add it here</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  info: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  infoText: { fontSize: 14, color: Colors.textSecondary },
  list: { paddingHorizontal: Spacing.base, paddingBottom: 100 },
  emptyList: { flex: 1 },
  songItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  songInfo: { flex: 1, marginRight: Spacing.md },
  songTitle: { fontSize: 16, fontWeight: '500', color: Colors.text },
  songArtist: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  likeButton: { padding: Spacing.xs },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg },
  emptySubtext: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.sm, textAlign: 'center' },
});
