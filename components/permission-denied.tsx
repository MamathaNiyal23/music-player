import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface PermissionDeniedProps {
  isBlocked: boolean;
  onAction: () => void;
}

export function PermissionDenied({ isBlocked, onAction }: PermissionDeniedProps) {
  return (
    <View style={styles.container}>
      <IconSymbol size={64} name="music.note.list" color={Colors.textSecondary} />
      <ThemedText type="title" style={styles.title}>
        {isBlocked ? 'Permission Blocked' : 'Permission Required'}
      </ThemedText>
      <ThemedText type="subtitle" style={styles.description}>
        {isBlocked
          ? 'You have denied permission permanently. Please enable access in Settings to use this app.'
          : 'This app needs access to your music library to display and play your songs.'}
      </ThemedText>
      <TouchableOpacity style={styles.button} onPress={onAction}>
        <ThemedText type="defaultSemiBold" style={styles.buttonText}>
          {isBlocked ? 'Open Settings' : 'Grant Access'}
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  title: {
    marginTop: Spacing.xl,
    textAlign: 'center',
  },
  description: {
    marginTop: Spacing.md,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  button: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Spacing.sm,
  },
  buttonText: {
    color: Colors.background,
  },
});