import * as MediaLibrary from 'expo-media-library';
import type { Song } from '@/types/Song';

const MIN_DURATION_MS = 10000;
const PAGE_SIZE = 100;

function getFilename(uri: string): string {
  const parts = uri.split('/');
  const filename = parts[parts.length - 1] || '';
  return filename.replace(/\.[^/.]+$/, '');
}

export async function fetchAllSongs(): Promise<Song[]> {
  const assets: MediaLibrary.Asset[] = [];
  let hasNextPage = true;
  let after: string | undefined = undefined;

  while (hasNextPage) {
    const result = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.audio,
      first: PAGE_SIZE,
      after,
    });

    assets.push(...result.assets);
    hasNextPage = result.hasNextPage;
    after = result.endCursor;
  }

  const songs: Song[] = [];
  const seenUris = new Set<string>();

  for (const asset of assets) {
    const durationMs = (asset.duration || 0) * 1000;
    if (durationMs > 0 && durationMs < MIN_DURATION_MS) {
      continue;
    }

    const playUri = asset.uri;
    if (!playUri) {
      continue;
    }

    if (seenUris.has(playUri)) {
      continue;
    }
    seenUris.add(playUri);

    let title = asset.filename || getFilename(asset.uri) || 'Unknown Title';
    title = title.replace(/\.[^/.]+$/, '');

    const artist = (asset as any).artist || 'Unknown Artist';
    const album = (asset as any).album || 'Unknown Album';

    songs.push({
      id: asset.id,
      title,
      artist,
      album,
      duration: durationMs,
      uri: playUri,
      artwork: asset.uri,
    });
  }

  return songs;
}