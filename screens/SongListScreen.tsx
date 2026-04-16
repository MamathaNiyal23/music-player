import { useEffect, useCallback, useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Pressable,
  Text,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { usePlayerStore } from '@/stores/usePlayerStore';
import {
  requestPermission,
  getPermissionStatus,
  openSettings,
  onForegroundCheckPermission,
} from '@/services/permission';
import { fetchAllSongs } from '@/services/musicDiscovery';
import { PermissionDenied } from '@/components/permission-denied';
import { SongPopupMenu } from '@/components/song-popup-menu';
import type { Song } from '@/types/Song';

type SortOption = 'A-Z' | 'Z-A' | 'Artist' | 'Duration';

export default function SongListScreen() {
  const {
    permissionStatus,
    setPermissionStatus,
    songs,
    setSongs,
    isLoadingSongs,
    setLoadingSongs,
    playSong,
  } = usePlayerStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('A-Z');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [showPopupMenu, setShowPopupMenu] = useState(false);
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });

  const loadSongs = useCallback(async () => {
    setLoadingSongs(true);
    try {
      const fetchedSongs = await fetchAllSongs();
      setSongs(fetchedSongs);
    } catch (error) {
      console.error('Failed to load songs:', error);
    } finally {
      setLoadingSongs(false);
    }
  }, [setSongs, setLoadingSongs]);

  const handlePermission = useCallback(async () => {
    const status = await requestPermission();
    setPermissionStatus(status);
    if (status === 'granted') {
      loadSongs();
    }
  }, [setPermissionStatus, loadSongs]);

  const handleOpenSettings = useCallback(async () => {
    await openSettings();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      let status = await getPermissionStatus();
      if (status === 'undetermined') {
        status = await requestPermission();
      }
      if (isMounted) {
        setPermissionStatus(status);
        if (status === 'granted') {
          loadSongs();
        }
      }
    };

    init();

    const unsubscribe = onForegroundCheckPermission(async () => {
      if (!isMounted) return;
      const status = await getPermissionStatus();
      setPermissionStatus(status);
      if (status === 'granted') {
        loadSongs();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [setPermissionStatus, loadSongs]);

  const filteredAndSortedSongs = useMemo(() => {
    let result = [...songs];
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (song) =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query)
      );
    }
    result.sort((a, b) => {
      switch (sortOption) {
        case 'A-Z':
          return a.title.localeCompare(b.title);
        case 'Z-A':
          return b.title.localeCompare(a.title);
        case 'Artist':
          return a.artist.localeCompare(b.artist);
        case 'Duration':
          return b.duration - a.duration;
        default:
          return 0;
      }
    });
    return result;
  }, [songs, searchQuery, sortOption]);

  const handleSongPress = useCallback(
    (song: Song, index: number) => {
      playSong(song, filteredAndSortedSongs, index);
    },
    [playSong, filteredAndSortedSongs]
  );

  const handleOpenMenu = useCallback((song: Song, event: { pageX: number; pageY: number }) => {
    setSelectedSong(song);
    setPopupPosition({ x: event.pageX, y: event.pageY });
    setShowPopupMenu(true);
  }, []);

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => (
      <Pressable
        style={styles.songItem}
        onPress={() => handleSongPress(item, index)}>
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {item.artist}
          </Text>
        </View>
        <TouchableOpacity
          onPress={(e) => handleOpenMenu(item, e.nativeEvent)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <MaterialIcons name="more-vert" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      </Pressable>
    ),
    [handleSongPress, handleOpenMenu]
  );

  if (permissionStatus === 'denied' || permissionStatus === 'blocked') {
    return (
      <PermissionDenied
        isBlocked={permissionStatus === 'blocked'}
        onAction={permissionStatus === 'blocked' ? handleOpenSettings : handlePermission}
      />
    );
  }

  if ((isLoadingSongs || permissionStatus === 'undetermined') && songs.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <ThemedText type="subtitle" style={styles.loadingText}>
          Loading songs...
        </ThemedText>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Music Player</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <MaterialIcons name="search" size={20} color={Colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search songs..."
              placeholderTextColor={Colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setShowSortMenu(!showSortMenu)}>
            <MaterialIcons name="sort" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showSortMenu && (
            <View style={styles.sortMenu}>
              {(['A-Z', 'Z-A', 'Artist', 'Duration'] as SortOption[]).map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.sortMenuItem,
                    sortOption === option && styles.sortMenuItemActive,
                  ]}
                  onPress={() => {
                    setSortOption(option);
                    setShowSortMenu(false);
                  }}>
                  <Text
                    style={[
                      styles.sortMenuItemText,
                      sortOption === option && styles.sortMenuItemTextActive,
                    ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={filteredAndSortedSongs}
        keyExtractor={(item) => item.id}
        renderItem={renderSong}
        contentContainerStyle={[
          styles.list,
          filteredAndSortedSongs.length === 0 && styles.emptyList,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingSongs}
            onRefresh={loadSongs}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {songs.length === 0 ? 'No songs found' : 'No songs match your search'}
            </Text>
          </View>
        }
      />

      {showPopupMenu && selectedSong && (
        <SongPopupMenu
          song={selectedSong}
          onClose={() => {
            setShowPopupMenu(false);
            setSelectedSong(null);
          }}
          anchorPosition={popupPosition}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: Spacing.sm },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.md },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchContainer: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceVariant,
    borderRadius: Spacing.sm, paddingHorizontal: Spacing.md, height: 44, gap: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 16, color: Colors.text, height: '100%' },
  sortButton: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surfaceVariant, borderRadius: Spacing.sm,
  },
  sortMenu: {
    position: 'absolute', top: '100%', right: 0, backgroundColor: Colors.surface,
    borderRadius: Spacing.sm, borderWidth: 1, borderColor: Colors.divider,
    marginTop: Spacing.xs, zIndex: 100, minWidth: 120,
  },
  sortMenuItem: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  sortMenuItemActive: { backgroundColor: Colors.surfaceVariant },
  sortMenuItemText: { fontSize: 14, color: Colors.text },
  sortMenuItemTextActive: { color: Colors.primary, fontWeight: '600' },
  centered: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: Spacing.base, color: Colors.textSecondary },
  list: { padding: Spacing.base, paddingBottom: 100 },
  emptyList: { flex: 1 },
  songItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  songInfo: { flex: 1, marginRight: Spacing.md },
  songTitle: { fontSize: 16, fontWeight: '500', color: Colors.text },
  songArtist: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
