import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Q } from '@nozbe/watermelondb';
import database from '@/db';
import type Generator from '@/db/models/Generator';
import type GeneratorLog from '@/db/models/GeneratorLog';
import { CameraCapture } from '@/components/generators/CameraCapture';
import { Colors } from '@/constants/colors';
import { getOneTimeLocation } from '@/hooks/useLocation';
import { calcMinutesDiff } from '@/utils/horometer';
import { useRequireRole } from '@/auth/useRequireRole';
import { uploadGeneratorPhoto } from '@/supabase/storage';

export default function StopGeneratorScreen() {
  useRequireRole(['GUARD', 'ADMIN']);
  const { generatorId } = useLocalSearchParams<{ generatorId: string }>();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleCapture(photoUri: string) {
    if (!generatorId) return;
    setSaving(true);
    try {
      const coords = await getOneTimeLocation();
      const endTime = Date.now();

      await database.write(async () => {
        const generator = await database.get<Generator>('generators').find(generatorId);

        const openLogs = await database
          .get<GeneratorLog>('generator_logs')
          .query(
            Q.where('generator_id', generatorId),
            Q.where('end_time', null),
          )
          .fetch();

        if (openLogs.length === 0) throw new Error('No hay registro de encendido activo');

        const openLog = openLogs[0];
        const minutes = calcMinutesDiff(openLog.startTime, endTime);

        await openLog.update((log) => {
          log.endTime = endTime;
          log.endPhotoUrl = photoUri;
          log.gpsLat = coords?.lat ?? log.gpsLat;
          log.gpsLon = coords?.lon ?? log.gpsLon;
          log.minutesAdded = minutes;
          (log as any).updatedAt = endTime;
        });

        await generator.update((g) => {
          g.totalHorometer = g.totalHorometer + minutes;
          g.isRunning = false;
          (g as any).updatedAt = endTime;
        });

        uploadGeneratorPhoto(photoUri, generatorId, openLog.id, 'end')
          .then((url) => {
            if (url !== photoUri) {
              database.write(async () => {
                await openLog.update((l) => {
                  l.endPhotoUrl = url;
                  (l as any).updatedAt = Date.now();
                });
              });
            }
          })
          .catch(() => {});
      });

      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo registrar el apagado');
    } finally {
      setSaving(false);
    }
  }

  if (saving) {
    return (
      <View style={styles.saving}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.savingText}>Calculando horómetro...</Text>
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
    backgroundColor: Colors.primaryDark,
    gap: 16,
  },
  savingText: { color: Colors.textInverse, fontSize: 18, fontWeight: '700' },
});
