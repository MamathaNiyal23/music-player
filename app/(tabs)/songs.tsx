import { useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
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
import type { Song } from '@/types/Song';

export default function SongsScreen() {
  const {
    permissionStatus,
    setPermissionStatus,
    songs,
    setSongs,
    isLoadingSongs,
    setLoadingSongs,
  } = usePlayerStore();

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

  const renderSong = ({ item }: { item: Song }) => (
    <View style={styles.songItem}>
      <ThemedText>{item.title}</ThemedText>
      <ThemedText type="subtitle">{item.artist}</ThemedText>
    </View>
  );

  if (permissionStatus === 'denied' || permissionStatus === 'blocked') {
    return (
      <PermissionDenied
        isBlocked={permissionStatus === 'blocked'}
        onAction={permissionStatus === 'blocked' ? handleOpenSettings : handlePermission}
      />
    );
  }

  if (isLoadingSongs || permissionStatus === 'undetermined') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <ThemedText type="subtitle" style={styles.loadingText}>
          Requesting permission...
        </ThemedText>
      </View>
    );
  }

  if (songs.length === 0) {
    return (
      <View style={styles.centered}>
        <ThemedText type="subtitle">No songs found</ThemedText>
        <ThemedText type="subtitle" style={styles.subText}>
          Your music library is empty
        </ThemedText>
        <TouchableOpacity style={styles.retryButton} onPress={loadSongs}>
          <ThemedText type="defaultSemiBold" style={styles.retryText}>
            Retry
          </ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        renderItem={renderSong}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: Spacing.base,
    color: Colors.textSecondary,
  },
  subText: {
    marginTop: Spacing.xs,
    color: Colors.textTertiary,
  },
  list: {
    padding: Spacing.base,
  },
  songItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  retryButton: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Spacing.sm,
  },
  retryText: {
    color: Colors.background,
  },
});