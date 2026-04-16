import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Audio } from 'expo-av';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import '@/stores/usePlayerStore';
import '@/stores/useLibraryStore';
import { MiniPlayer } from '@/components/mini-player';

export const unstable_settings = {
  anchor: '(tabs)',
};

async function configureAudio() {
  await Audio.setAudioModeAsync({
    staysActiveInBackground: true,
    playsInSilentModeIOS: true,
    shouldDuckAndroid: true,
  });
}

const DarkNavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#121212',
    card: '#1E1E1E',
    text: '#FFFFFF',
    border: '#333333',
    primary: '#BB86FC',
  },
};

export default function RootLayout() {
  useEffect(() => {
    configureAudio();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider value={DarkNavTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{
              presentation: 'modal',
              title: 'Now Playing',
              headerShown: false,
            }}
          />
        </Stack>
        <MiniPlayer />
        <StatusBar style="light" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}