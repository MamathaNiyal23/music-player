import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';

export default function NowPlayingScreen() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">Now Playing</ThemedText>
      <Link href="/" dismissTo style={styles.link}>
        <ThemedText type="link">Close</ThemedText>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.base,
  },
  link: {
    marginTop: Spacing.lg,
  },
});