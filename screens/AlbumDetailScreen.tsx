import { useMemo, useCallback, useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Pressable, Modal, TextInput } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { formatListSummary } from '@/utils/formatSummary';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import type { Song } from '@/types/Song';

export default function AlbumDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { songs, playSong } = usePlayerStore();
  const { albums, removeSongFromAlbum, addSongToAlbum } = useLibraryStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const album = useMemo(() => albums.find((a) => a.id === id), [albums, id]);
  const albumSongs = useMemo(() => album ? songs.filter((song) => album.songIds.includes(song.id)) : [], [songs, album]);
  const availableSongs = useMemo(() => album ? songs.filter((song) => !album.songIds.includes(song.id)) : [], [songs, album]);
  const filteredAvailableSongs = useMemo(() => {
    if (!searchQuery.trim()) return availableSongs;
    const query = searchQuery.toLowerCase();
    return availableSongs.filter((song) => song.title.toLowerCase().includes(query) || song.artist.toLowerCase().includes(query));
  }, [availableSongs, searchQuery]);

  const handleSongPress = useCallback((song: Song, index: number) => { playSong(song, albumSongs, index); }, [playSong, albumSongs]);
  const handleRemoveSong = useCallback((songId: string) => { if (album) removeSongFromAlbum(album.id, songId); }, [album, removeSongFromAlbum]);
  const handleAddSong = useCallback((songId: string) => { if (album) addSongToAlbum(album.id, songId); }, [album, addSongToAlbum]);
  const handlePlayAll = useCallback(() => { if (albumSongs.length > 0) playSong(albumSongs[0], albumSongs, 0); }, [playSong, albumSongs]);

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => (
      <Pressable style={styles.songItem} onPress={() => handleSongPress(item, index)}>
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{item.artist}</Text>
        </View>
        <TouchableOpacity style={styles.removeButton} onPress={() => handleRemoveSong(item.id)}>
          <MaterialIcons name="close" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
      </Pressable>
    ),
    [handleSongPress, handleRemoveSong]
  );

  const renderAvailableSong = useCallback(
    ({ item }: { item: Song }) => (
      <Pressable style={styles.songItem} onPress={() => handleAddSong(item.id)}>
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{item.artist}</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => handleAddSong(item.id)}>
          <MaterialIcons name="add" size={18} color={Colors.background} />
        </TouchableOpacity>
      </Pressable>
    ),
    [handleAddSong]
  );

  if (!album) return <SafeAreaView style={styles.container} edges={['bottom']}><Stack.Screen options={{ title: 'Album Not Found' }} /><View style={styles.emptyState}><Text style={styles.emptyText}>Album not found</Text></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: album.name }} />
      <View style={styles.info}>
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>{formatListSummary(albumSongs)}</Text>
          <View style={styles.infoActions}>
            <TouchableOpacity style={styles.playAllButton} onPress={handlePlayAll}>
              <MaterialIcons name="play-arrow" size={16} color={Colors.background} /><Text style={styles.playAllButtonText}> Play All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addSongsButton} onPress={() => setShowAddModal(true)}>
              <Text style={styles.addSongsButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <FlatList
        data={albumSongs}
        keyExtractor={(item) => item.id}
        renderItem={renderSong}
        contentContainerStyle={[styles.list, albumSongs.length === 0 && styles.emptyList]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="album" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No songs in this album</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => setShowAddModal(true)}>
              <Text style={styles.emptyButtonText}>Add Songs</Text>
            </TouchableOpacity>
          </View>
        }
      />
      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}><MaterialIcons name="close" size={24} color={Colors.text} /></TouchableOpacity>
            <Text style={styles.modalTitle}>Add Songs</Text>
            <View style={{ width: 32 }} />
          </View>
          <View style={styles.searchContainer}>
            <MaterialIcons name="search" size={20} color={Colors.textSecondary} />
            <TextInput style={styles.searchInput} placeholder="Search songs..." placeholderTextColor={Colors.textTertiary} value={searchQuery} onChangeText={setSearchQuery} />
          </View>
          <FlatList
            data={filteredAvailableSongs}
            keyExtractor={(item) => item.id}
            renderItem={renderAvailableSong}
            contentContainerStyle={styles.modalList}
            ListEmptyComponent={<View style={styles.modalEmptyState}><Text style={styles.modalEmptyText}>{availableSongs.length === 0 ? 'No songs available to add' : 'No matching songs found'}</Text></View>}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  info: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  infoText: { fontSize: 14, color: Colors.textSecondary },
  infoActions: { flexDirection: 'row', gap: Spacing.sm },
  playAllButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md, backgroundColor: Colors.secondary, borderRadius: Spacing.sm },
  playAllButtonText: { fontSize: 14, color: Colors.background, fontWeight: '600' },
  addSongsButton: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md, backgroundColor: Colors.primary, borderRadius: Spacing.sm },
  addSongsButtonText: { fontSize: 14, color: Colors.background, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.base, paddingBottom: 100 },
  emptyList: { flex: 1 },
  songItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  songInfo: { flex: 1, marginRight: Spacing.md },
  songTitle: { fontSize: 16, fontWeight: '500', color: Colors.text },
  songArtist: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  removeButton: { padding: Spacing.xs },
  addButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: 16 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg },
  emptyButton: { marginTop: Spacing.md, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, backgroundColor: Colors.primary, borderRadius: Spacing.sm },
  emptyButtonText: { fontSize: 14, color: Colors.background, fontWeight: '600' },
  modalContainer: { flex: 1, backgroundColor: Colors.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  modalTitle: { fontSize: 18, fontWeight: '600', color: Colors.text },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceVariant, borderRadius: Spacing.sm, paddingHorizontal: Spacing.md, marginHorizontal: Spacing.base, marginVertical: Spacing.sm, height: 44, gap: Spacing.sm },
  searchInput: { flex: 1, fontSize: 16, color: Colors.text },
  modalList: { paddingHorizontal: Spacing.base },
  modalEmptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl },
  modalEmptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
