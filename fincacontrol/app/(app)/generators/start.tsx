import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import database from '@/db';
import type Generator from '@/db/models/Generator';
import type GeneratorLog from '@/db/models/GeneratorLog';
import { CameraCapture } from '@/components/generators/CameraCapture';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';
import { getOneTimeLocation } from '@/hooks/useLocation';
import { generateId } from '@/utils/uuid';
import { useRequireRole } from '@/auth/useRequireRole';
import { uploadGeneratorPhoto, isPendingUpload } from '@/supabase/storage';

export default function StartGeneratorScreen() {
  useRequireRole(['GUARD', 'ADMIN']);
  const { generatorId } = useLocalSearchParams<{ generatorId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);

  async function handleCapture(photoUri: string) {
    if (!generatorId || !user) return;
    setSaving(true);
    try {
      const coords = await getOneTimeLocation();
      const logId = generateId();
      let photoUrl = photoUri;

      await database.write(async () => {
        const generator = await database.get<Generator>('generators').find(generatorId);
        await database.get<GeneratorLog>('generator_logs').create((log) => {
          (log as any)._raw.id = logId;
          log.generatorId = generatorId;
          log.userId = user.userId;
          log.startTime = Date.now();
          log.endTime = null;
          log.startPhotoUrl = photoUri;
          log.endPhotoUrl = null;
          log.gpsLat = coords?.lat ?? null;
          log.gpsLon = coords?.lon ?? null;
          log.minutesAdded = null;
          (log as any).updatedAt = Date.now();
        });
        await generator.update((g) => {
          g.isRunning = true;
          (g as any).updatedAt = Date.now();
        });
      });

      uploadGeneratorPhoto(photoUri, generatorId, logId, 'start')
        .then((url) => {
          if (url !== photoUri) {
            database.write(async () => {
              const log = await database.get<GeneratorLog>('generator_logs').find(logId);
              await log.update((l) => {
                l.startPhotoUrl = url;
                (l as any).updatedAt = Date.now();
              });
            });
          }
        })
        .catch(() => {});

      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo registrar el encendido');
    } finally {
      setSaving(false);
    }
  }

  if (saving) {
    return (
      <View style={styles.saving}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.savingText}>Guardando registro...</Text>
      </View>
    );
  }

  return (
    <CameraCapture
      onCapture={handleCapture}
      onCancel={() => router.back()}
    />
  );
}

const styles = StyleSheet.create({
  saving: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    gap: 16,
  },
  savingText: { color: Colors.textInverse, fontSize: 18, fontWeight: '700' },
});
