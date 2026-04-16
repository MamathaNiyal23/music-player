import { useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Pressable } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';

export function MiniPlayer() {
  const router = useRouter();
  const pathname = usePathname();
  const { currentSong, isPlaying, togglePlayPause } = usePlayerStore();
  const { toggleLike, isLiked } = useLibraryStore();
  const insets = useSafeAreaInsets();

  const isTabScreen = pathname === '/songs' || pathname === '/library';
  const bottomOffset = isTabScreen ? 60 + insets.bottom : insets.bottom;

  const lastTapRef = useRef<number>(0);
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);

  if (!currentSong) {
    return null;
  }

  const songIsLiked = isLiked(currentSong.id);

  const handlePress = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      toggleLike(currentSong.id);
      setShowLikeAnimation(true);
      setTimeout(() => setShowLikeAnimation(false), 500);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
      setTimeout(() => {
        if (lastTapRef.current !== 0 && now === lastTapRef.current) {
          router.push('/modal');
          lastTapRef.current = 0;
        }
      }, DOUBLE_TAP_DELAY);
    }
  };

  return (
    <View style={[styles.container, { bottom: bottomOffset }]}>
      <Pressable style={styles.inner} onPress={handlePress}>
        <View style={styles.info}>
          <View style={styles.artworkPlaceholder}>
            <MaterialIcons name="music-note" size={24} color={Colors.textSecondary} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {currentSong.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {currentSong.artist}
            </Text>
          </View>
          {songIsLiked && (
            <View style={styles.likedIndicator}>
              <MaterialIcons name="favorite" size={18} color={Colors.error} />
            </View>
          )}
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              router.push('/queue');
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <MaterialIcons name="queue-music" size={22} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.playButton}
            onPress={(e) => {
              e.stopPropagation();
              togglePlayPause();
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <MaterialIcons
              name={isPlaying ? 'pause' : 'play-arrow'}
              size={28}
              color={Colors.text}
            />
          </TouchableOpacity>
        </View>
        {showLikeAnimation && (
          <View style={styles.likeAnimation}>
            <MaterialIcons name="favorite" size={40} color={Colors.error} />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  artworkPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: Spacing.xs,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkText: {
    fontSize: 20,
    color: Colors.textSecondary,
  },
  textContainer: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  artist: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  likedIndicator: {
    marginLeft: Spacing.sm,
  },
  likedIcon: {
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 20,
    color: Colors.text,
  },
  likeAnimation: {
    position: 'absolute',
    right: 60,
    top: -20,
  },
  likeAnimationText: {
    fontSize: 40,
  },
});
