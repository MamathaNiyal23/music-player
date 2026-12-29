import { useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Pressable } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { formatListSummary } from '@/utils/formatSummary';
import { usePlayerStore } from '@/stores/usePlayerStore';
import type { Song } from '@/types/Song';

export default function SystemAlbumScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { songs, playSong } = usePlayerStore();
  const albumName = decodeURIComponent(name || '');
  const albumSongs = useMemo(() => songs.filter((song) => song.album === albumName), [songs, albumName]);
  const handleSongPress = useCallback((song: Song, index: number) => { playSong(song, albumSongs, index); }, [playSong, albumSongs]);
  const handlePlayAll = useCallback(() => { if (albumSongs.length > 0) playSong(albumSongs[0], albumSongs, 0); }, [playSong, albumSongs]);

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => (
      <Pressable style={styles.songItem} onPress={() => handleSongPress(item, index)}>
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{item.artist}</Text>
        </View>
        <TouchableOpacity onPress={handlePlayAll} style={styles.playButton}><MaterialIcons name="play-arrow" size={20} color={Colors.textSecondary} /></TouchableOpacity>
      </Pressable>
    ),
    [handleSongPress, handlePlayAll]
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: albumName || 'Album' }} />
      <View style={styles.info}>
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>{formatListSummary(albumSongs)}</Text>
          <TouchableOpacity style={styles.playAllButton} onPress={handlePlayAll}>
            <MaterialIcons name="play-arrow" size={16} color={Colors.background} /><Text style={styles.playAllButtonText}> Play All</Text>
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={albumSongs}
        keyExtractor={(item) => item.id}
        renderItem={renderSong}
        contentContainerStyle={[styles.list, albumSongs.length === 0 && styles.emptyList]}
        ListEmptyComponent={<View style={styles.emptyState}><MaterialIcons name="library-music" size={64} color={Colors.textSecondary} /><Text style={styles.emptyText}>No songs found</Text></View>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  info: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  infoText: { fontSize: 14, color: Colors.textSecondary },
  playAllButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md, backgroundColor: Colors.primary, borderRadius: Spacing.sm },
  playAllButtonText: { fontSize: 14, color: Colors.background, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.base, paddingBottom: 100 },
  emptyList: { flex: 1 },
  songItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  songInfo: { flex: 1, marginRight: Spacing.md },
  songTitle: { fontSize: 16, fontWeight: '500', color: Colors.text },
  songArtist: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  playButton: { padding: Spacing.xs },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg },
});
