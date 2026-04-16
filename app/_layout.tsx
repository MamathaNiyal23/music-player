import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Audio } from 'expo-av';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import '@/stores/usePlayerStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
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
  const load = useLibraryStore((state) => state.load);
  const [isReady, setIsReady] = useState(false);
  const pathname = usePathname();
  const isModal = pathname === '/modal';

  useEffect(() => {
    const prepare = async () => {
      await SplashScreen.preventAutoHideAsync();
      await configureAudio();
      await load();
      setIsReady(true);
      await SplashScreen.hideAsync();
    };
    prepare();
  }, [load]);

  if (!isReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={DarkNavTheme}>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: '#121212',
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontWeight: '600',
            },
            headerShadowVisible: false,
          }}>
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="modal"
            options={{
              presentation: 'modal',
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="album/[id]"
            options={{
              title: 'Album',
              headerShown: true,
            }}
          />
          <Stack.Screen
            name="album-name/[name]"
            options={{
              title: 'Album',
              headerShown: true,
            }}
          />
          <Stack.Screen
            name="artist/[name]"
            options={{
              title: 'Artist',
              headerShown: true,
            }}
          />
          <Stack.Screen
            name="liked-songs"
            options={{
              title: 'Liked Songs',
              headerShown: true,
            }}
          />
        </Stack>
        {!isModal && <MiniPlayer />}
        <StatusBar style="light" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}