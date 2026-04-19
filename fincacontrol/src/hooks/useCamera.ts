import { useRef } from 'react';
import { useCameraPermissions } from 'expo-camera';
import type { CameraView } from 'expo-camera';

export function useForcedCapture() {
  const [permission, requestPermission] = useCameraPermissions();

  async function capture(
    cameraRef: React.RefObject<CameraView>,
  ): Promise<string> {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) throw new Error('Permiso de cámara denegado');
    }
    const photo = await cameraRef.current!.takePictureAsync({
      quality: 0.7,
      skipProcessing: false,
    });
    if (!photo) throw new Error('Error al capturar foto');
    return photo.uri;
  }

  return { permission, requestPermission, capture };
}
