import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type Generator from '@/db/models/Generator';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';

export default function NewGeneratorScreen() {
  useRequireRole(['ADMIN']);
  const router = useRouter();

  const [code, setCode] = useState('');
  const [brand, setBrand] = useState('');
  const [farm, setFarm] = useState('');
  const [baseHorometer, setBaseHorometer] = useState('0');
  const [thresholdHours, setThresholdHours] = useState('250');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!code.trim() || !brand.trim() || !farm.trim()) {
      Alert.alert('Error', 'Código, marca y finca son obligatorios');
      return;
    }
    setLoading(true);
    try {
      await database.write(async () => {
        await database.get<Generator>('generators').create((gen) => {
          (gen as any)._raw.id = generateId();
          gen.code = code.trim().toUpperCase();
          gen.brand = brand.trim();
          gen.farm = farm.trim();
          gen.baseHorometer = parseInt(baseHorometer) || 0;
          gen.totalHorometer = parseInt(baseHorometer) || 0;
          gen.maintenanceThresholdHours = parseInt(thresholdHours) || 250;
          gen.isRunning = false;
          gen.isDeleted = false;
          (gen as any).updatedAt = Date.now();
        });
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo crear el generador');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Input label="Código *" value={code} onChangeText={setCode} placeholder="GEN-001" autoCapitalize="characters" />
        <Input label="Marca *" value={brand} onChangeText={setBrand} placeholder="Ej: Caterpillar" />
        <Input label="Finca *" value={farm} onChangeText={setFarm} placeholder="Ej: Finca Norte" />
        <Input
          label="Horómetro base (minutos)"
          value={baseHorometer}
          onChangeText={setBaseHorometer}
          keyboardType="numeric"
          placeholder="0"
        />
        <Input
          label="Umbral mantenimiento (horas)"
          value={thresholdHours}
          onChangeText={setThresholdHours}
          keyboardType="numeric"
          placeholder="250"
        />
        <Button label="Crear Generador" onPress={handleCreate} loading={loading} style={{ marginTop: 8 }} />
        <Button label="Cancelar" variant="ghost" onPress={() => router.back()} style={{ marginTop: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 4 },
});
