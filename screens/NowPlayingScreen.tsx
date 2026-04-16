import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';

function formatTime(ms: number): string {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getRepeatIcon(mode: 'off' | 'all' | 'one'): 'repeat-one' | 'repeat' {
  return mode === 'one' ? 'repeat-one' : 'repeat';
}

export default function NowPlayingScreen() {
  const router = useRouter();
  const {
    currentSong, isPlaying, position, duration, repeatMode, isShuffled,
    togglePlayPause, next, previous, seek, toggleRepeat, toggleShuffle,
  } = usePlayerStore();
  const { toggleLike, isLiked } = useLibraryStore();

  const isCurrentSongLiked = currentSong ? isLiked(currentSong.id) : false;

  if (!currentSong) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.dismiss()}>
            <MaterialIcons name="keyboard-arrow-down" size={28} color={Colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No song playing</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.dismiss()} style={styles.headerButton}>
          <MaterialIcons name="keyboard-arrow-down" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <TouchableOpacity style={styles.headerButton} onPress={() => toggleLike(currentSong.id)}>
          <MaterialIcons
            name={isCurrentSongLiked ? 'favorite' : 'favorite-border'}
            size={24}
            color={isCurrentSongLiked ? Colors.error : Colors.text}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.artworkContainer}>
          <View style={styles.artwork}>
            <MaterialIcons name="music-note" size={100} color={Colors.textSecondary} />
          </View>
        </View>

        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={2}>{currentSong.title}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{currentSong.artist}</Text>
        </View>

        <View style={styles.progressContainer}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={duration || 1}
            value={position}
            onSlidingComplete={(value: number) => seek(value)}
            minimumTrackTintColor={Colors.primary}
            maximumTrackTintColor={Colors.surfaceVariant}
            thumbTintColor={Colors.primary}
          />
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(position)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.modeButton, isShuffled && styles.modeButtonActive]}
            onPress={toggleShuffle}>
            <MaterialIcons
              name="shuffle"
              size={24}
              color={isShuffled ? Colors.primary : Colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={previous}>
            <MaterialIcons name="skip-previous" size={36} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.playButton} onPress={togglePlayPause}>
            <MaterialIcons
              name={isPlaying ? 'pause' : 'play-arrow'}
              size={36}
              color={Colors.background}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={next}>
            <MaterialIcons name="skip-next" size={36} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, repeatMode !== 'off' && styles.modeButtonActive]}
            onPress={toggleRepeat}>
            <MaterialIcons
              name={getRepeatIcon(repeatMode)}
              size={24}
              color={repeatMode !== 'off' ? Colors.primary : Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
  },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  content: { flex: 1, paddingHorizontal: Spacing.xl, justifyContent: 'center' },
  artworkContainer: { alignItems: 'center', marginBottom: Spacing.xxxl },
  artwork: {
    width: 280, height: 280, borderRadius: 12, backgroundColor: Colors.surfaceVariant,
    alignItems: 'center', justifyContent: 'center',
  },
  songInfo: { alignItems: 'center', marginBottom: Spacing.xxl },
  songTitle: { fontSize: 22, fontWeight: 'bold', color: Colors.text, textAlign: 'center' },
  songArtist: { fontSize: 16, color: Colors.textSecondary, marginTop: Spacing.xs },
  progressContainer: { marginBottom: Spacing.xl },
  slider: { width: '100%', height: 40 },
  timeContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.xs },
  timeText: { fontSize: 12, color: Colors.textSecondary },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  modeButton: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, opacity: 0.6,
  },
  modeButtonActive: { opacity: 1 },
  controlButton: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  playButton: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
