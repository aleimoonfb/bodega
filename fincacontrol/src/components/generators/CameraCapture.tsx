import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Colors } from '@/constants/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface CameraCaptureProps {
  onCapture: (uri: string) => void;
  onCancel: () => void;
}

/**
 * CameraCapture — refactored for expo-camera v17+.
 *
 * KEY FIX: <CameraView> does NOT support children in v17.
 * All overlays (buttons, instructions, loading) are placed as
 * siblings OUTSIDE the CameraView tag, using position:'absolute'
 * and zIndex to render on top of the camera preview.
 */
export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const handleCameraReady = useCallback(() => {
    console.log('[Camera] Camera ready — preview active');
    setIsCameraReady(true);
  }, []);

  async function handleCapture() {
    if (!cameraRef.current || !isCameraReady || capturing) {
      console.log('[Camera] Capture blocked — ready:', isCameraReady, 'capturing:', capturing, 'ref:', !!cameraRef.current);
      return;
    }
    setCapturing(true);
    try {
      // Critical: give the camera hardware time to stabilize the preview frame.
      // Without this delay, Android frequently returns "Failed to capture image".
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Double-check ref is still alive after the async delay
      if (!cameraRef.current) {
        console.warn('[Camera] Ref lost after delay');
        return;
      }

      console.log('[Camera] Taking picture…');
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        // skipProcessing MUST be true on expo-camera v17 — without it,
        // the native module tries to post-process and crashes on many Android devices.
        skipProcessing: true,
        base64: false,
      });

      console.log('[Camera] Photo result:', photo ? `uri=${photo.uri?.substring(0, 50)}…` : 'null');

      if (photo?.uri) {
        onCapture(photo.uri);
      } else {
        Alert.alert('Error', 'La cámara no devolvió una imagen. Intenta de nuevo.');
      }
    } catch (e: any) {
      console.warn('[Camera] Capture error:', e?.message ?? e);
      // Specific guidance based on error type
      const msg = e?.message ?? '';
      if (msg.includes('Failed to capture')) {
        Alert.alert(
          'Error de Captura',
          'No se pudo capturar la imagen.\nCierra la cámara, espera 2 segundos y vuelve a abrirla.',
        );
      } else {
        Alert.alert('Error', 'No se pudo tomar la foto.\n' + msg);
      }
    } finally {
      setCapturing(false);
    }
  }

  // --- Permission loading ---
  if (!permission) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // --- Permission denied ---
  if (!permission.granted) {
    return (
      <View style={styles.permContainer}>
        <Text style={styles.permEmoji}>📷</Text>
        <Text style={styles.permTitle}>Permiso de Cámara</Text>
        <Text style={styles.permText}>
          Se requiere acceso a la cámara para registrar el generador.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Otorgar Permiso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelBtnText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- Camera view ---
  // CRITICAL: No children inside <CameraView> — all overlays are siblings
  return (
    <View style={styles.container}>
      {/* Camera preview — NO children */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        mode="picture"
        onCameraReady={handleCameraReady}
      />

      {/* Loading overlay — sibling, positioned absolute on top */}
      {!isCameraReady && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Iniciando cámara…</Text>
        </View>
      )}

      {/* Instruction banner — top of screen */}
      <View style={styles.topBar}>
        <Text style={styles.instruction}>
          📷 Fotografía el generador en tiempo real
        </Text>
      </View>

      {/* Bottom controls — shutter + cancel */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cancelRound} onPress={onCancel}>
          <Text style={styles.cancelRoundText}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.shutter,
            capturing && styles.shutterActive,
            !isCameraReady && styles.shutterDisabled,
          ]}
          onPress={handleCapture}
          disabled={capturing || !isCameraReady}
          activeOpacity={0.7}
        >
          {capturing ? (
            <ActivityIndicator color={Colors.primary} size="small" />
          ) : (
            <View style={styles.shutterInner} />
          )}
        </TouchableOpacity>

        {/* Spacer to balance the row layout */}
        <View style={{ width: 56 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  camera: {
    // Explicit dimensions — prevents zero-size on Android
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
  },

  // --- Overlays (siblings, not children of CameraView) ---
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    gap: 16,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  instruction: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingBottom: Platform.OS === 'ios' ? 44 : 28,
    zIndex: 10,
  },

  shutter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  shutterActive: { backgroundColor: '#ccc', transform: [{ scale: 0.92 }] },
  shutterDisabled: { opacity: 0.35 },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#fff',
  },

  cancelRound: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  cancelRoundText: { color: '#fff', fontSize: 22, fontWeight: '700' },

  // --- Permission screen ---
  permContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: Colors.background,
    gap: 12,
  },
  permEmoji: { fontSize: 48 },
  permTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  permText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  permBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 8,
  },
  permBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: { padding: 12, marginTop: 4 },
  cancelBtnText: { color: Colors.textSecondary, fontSize: 15 },
});
