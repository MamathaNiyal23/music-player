import { useState, useMemo, useCallback } from 'react';
import {
  StyleSheet, View, Text, FlatList, TouchableOpacity, TextInput, Modal, Alert,
} from 'react-native';
import { useRouter, Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { usePlayerStore } from '@/stores/usePlayerStore';

interface ArtistGroup { name: string; songCount: number; }
interface AlbumGroup { name: string; songCount: number; }

export default function LibraryScreen() {
  const router = useRouter();
  const { albums, likedSongIds, createAlbum, deleteAlbum, isLoaded } = useLibraryStore();
  const { songs } = usePlayerStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const likedSongCount = likedSongIds.length;

  const artists = useMemo(() => {
    const artistMap = new Map<string, number>();
    songs.forEach((song) => {
      const count = artistMap.get(song.artist) || 0;
      artistMap.set(song.artist, count + 1);
    });
    return Array.from(artistMap.entries()).map(([name, songCount]) => ({ name, songCount }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [songs]);

  const systemAlbums = useMemo(() => {
    const albumMap = new Map<string, number>();
    songs.forEach((song) => {
      const count = albumMap.get(song.album) || 0;
      albumMap.set(song.album, count + 1);
    });
    return Array.from(albumMap.entries()).map(([name, songCount]) => ({ name, songCount }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [songs]);

  const handleCreateAlbum = useCallback(() => {
    if (newAlbumName.trim()) { createAlbum(newAlbumName.trim()); setNewAlbumName(''); setShowCreateModal(false); }
  }, [newAlbumName, createAlbum]);

  const handleDeleteAlbum = useCallback((albumId: string, albumName: string) => {
    Alert.alert('Delete Album', `Are you sure you want to delete "${albumName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAlbum(albumId) },
    ]);
  }, [deleteAlbum]);

  const renderSectionHeader = (title: string) => (
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text></View>
  );

  const renderLikedSongsItem = () => (
    <TouchableOpacity style={styles.listItem} onPress={() => router.push('/liked-songs' as Href)}>
      <View style={styles.itemIcon}><MaterialIcons name="favorite" size={24} color={Colors.error} /></View>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>Liked Songs</Text>
        <Text style={styles.itemSubtitle}>{likedSongCount} {likedSongCount === 1 ? 'song' : 'songs'}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={Colors.textSecondary} />
    </TouchableOpacity>
  );

  const renderAlbumItem = ({ item }: { item: { id: string; name: string; songIds: string[] } }) => (
    <TouchableOpacity style={styles.listItem} onPress={() => router.push(`/album/${item.id}` as Href)}
      onLongPress={() => handleDeleteAlbum(item.id, item.name)}>
      <View style={styles.itemIcon}><MaterialIcons name="album" size={24} color={Colors.textSecondary} /></View>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.songIds.length} {item.songIds.length === 1 ? 'song' : 'songs'}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={Colors.textSecondary} />
    </TouchableOpacity>
  );

  const renderArtistItem = ({ item }: { item: ArtistGroup }) => (
    <TouchableOpacity style={styles.listItem} onPress={() => router.push(`/artist/${encodeURIComponent(item.name)}` as Href)}>
      <View style={styles.itemIcon}><MaterialIcons name="person" size={24} color={Colors.textSecondary} /></View>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.songCount} {item.songCount === 1 ? 'song' : 'songs'}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={Colors.textSecondary} />
    </TouchableOpacity>
  );

  const renderSystemAlbumItem = ({ item }: { item: AlbumGroup }) => (
    <TouchableOpacity style={styles.listItem} onPress={() => router.push(`/album-name/${encodeURIComponent(item.name)}` as Href)}>
      <View style={styles.itemIcon}><MaterialIcons name="library-music" size={24} color={Colors.textSecondary} /></View>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.songCount} {item.songCount === 1 ? 'song' : 'songs'}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={Colors.textSecondary} />
    </TouchableOpacity>
  );

  if (!isLoaded) return <View style={styles.loadingContainer}><Text style={styles.loadingText}>Loading...</Text></View>;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}><Text style={styles.headerTitle}>Music Player</Text></View>
      <FlatList
        data={[]}
        renderItem={null}
        ListHeaderComponent={
          <>
            {renderLikedSongsItem()}
            {renderSectionHeader('Your Albums')}
            <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
              <Text style={styles.createButtonText}>+ Create Album</Text>
            </TouchableOpacity>
            {albums.map((album) => <View key={album.id}>{renderAlbumItem({ item: album })}</View>)}
            {albums.length === 0 && <Text style={styles.emptyText}>No albums yet</Text>}
            {renderSectionHeader('Artists')}
            {artists.slice(0, 20).map((artist) => <View key={artist.name}>{renderArtistItem({ item: artist })}</View>)}
            {artists.length === 0 && <Text style={styles.emptyText}>No artists found</Text>}
            {renderSectionHeader('Albums')}
            {systemAlbums.slice(0, 20).map((album) => <View key={album.name}>{renderSystemAlbumItem({ item: album })}</View>)}
            {systemAlbums.length === 0 && <Text style={styles.emptyText}>No albums found</Text>}
            <View style={styles.bottomPadding} />
          </>
        }
        contentContainerStyle={[styles.listContent, { paddingBottom: 100 }]}
      />
      <Modal visible={showCreateModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Album</Text>
            <TextInput style={styles.modalInput} placeholder="Album name" placeholderTextColor={Colors.textTertiary}
              value={newAlbumName} onChangeText={setNewAlbumName} autoFocus />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButton} onPress={() => { setNewAlbumName(''); setShowCreateModal(false); }}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary]} onPress={handleCreateAlbum}>
                <Text style={styles.modalButtonTextPrimary}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 16, color: Colors.textSecondary },
  header: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.md },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: Colors.text },
  listContent: { paddingHorizontal: Spacing.base },
  sectionHeader: { paddingVertical: Spacing.md },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, textTransform: 'uppercase' },
  listItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm, borderRadius: Spacing.sm },
  itemIcon: { width: 48, height: 48, borderRadius: Spacing.xs, backgroundColor: Colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' },
  itemContent: { flex: 1, marginLeft: Spacing.md },
  itemTitle: { fontSize: 16, fontWeight: '500', color: Colors.text },
  itemSubtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  createButton: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm },
  createButtonText: { fontSize: 14, color: Colors.primary, fontWeight: '500' },
  emptyText: { fontSize: 14, color: Colors.textTertiary, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm, fontStyle: 'italic' },
  bottomPadding: { height: 100 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center' },
  modalContent: { backgroundColor: Colors.surface, borderRadius: Spacing.md, padding: Spacing.lg, width: '80%', maxWidth: 400 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.lg, textAlign: 'center' },
  modalInput: { backgroundColor: Colors.surfaceVariant, borderRadius: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, fontSize: 16, color: Colors.text, marginBottom: Spacing.lg },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md },
  modalButton: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, borderRadius: Spacing.sm },
  modalButtonPrimary: { backgroundColor: Colors.primary },
  modalButtonText: { fontSize: 16, color: Colors.textSecondary },
  modalButtonTextPrimary: { fontSize: 16, color: Colors.background, fontWeight: '600' },
});
