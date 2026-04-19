import * as FileSystem from 'expo-file-system';

const EncodingType = { Base64: 'base64' } as const;
import { supabase } from './client';

const BUCKET = 'fincacontrol-photos';

export async function uploadPhoto(
  localUri: string,
  path: string,
): Promise<string> {
  const fileInfo = await FileSystem.getInfoAsync(localUri);
  if (!fileInfo.exists) throw new Error('Archivo de foto no encontrado');

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: EncodingType.Base64,
  });

  const arrayBuffer = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadGeneratorPhoto(
  localUri: string,
  generatorId: string,
  logId: string,
  type: 'start' | 'end',
): Promise<string> {
  const path = `generators/${generatorId}/${logId}_${type}.jpg`;
  return uploadPhoto(localUri, path);
}

export function isPendingUpload(url: string): boolean {
  return url.startsWith('file://');
}
