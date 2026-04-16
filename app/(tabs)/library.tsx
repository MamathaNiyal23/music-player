import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/utils/colors';
import { Spacing } from '@/utils/spacing';

export default function LibraryScreen() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">Library</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.base,
  },
});