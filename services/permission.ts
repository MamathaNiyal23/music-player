import * as MediaLibrary from 'expo-media-library';
import { Linking, AppState, AppStateStatus } from 'react-native';

export type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'undetermined';

export async function requestPermission(): Promise<PermissionStatus> {
  const { status, canAskAgain } = await MediaLibrary.requestPermissionsAsync();

  if (status === 'granted') {
    return 'granted';
  }

  if (status === 'denied') {
    if (!canAskAgain) {
      return 'blocked';
    }
    return 'denied';
  }

  return 'undetermined';
}

export async function getPermissionStatus(): Promise<PermissionStatus> {
  const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync();

  if (status === 'granted') {
    return 'granted';
  }

  if (status === 'denied') {
    if (!canAskAgain) {
      return 'blocked';
    }
    return 'denied';
  }

  return 'undetermined';
}

export async function openSettings(): Promise<void> {
  await Linking.openSettings();
}

let appStateListener: ((state: AppStateStatus) => void) | null = null;

export function onForegroundCheckPermission(callback: () => void): () => void {
  const handler = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active') {
      callback();
    }
  };

  appStateListener = handler;
  const subscription = AppState.addEventListener('change', handler);

  return () => {
    subscription.remove();
    appStateListener = null;
  };
}