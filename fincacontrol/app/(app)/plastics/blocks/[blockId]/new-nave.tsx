import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import database from '@/db';
import type Nave from '@/db/models/Nave';
import type Sector from '@/db/models/Sector';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';

export default function NewNaveScreen() {
  useRequireRole(['ADMIN']);
  const { blockId } = useLocalSearchParams<{ blockId: string }>();
  const router = useRouter();
  const [name, setName] = useState('');
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim() || !width || !length) {
      Alert.alert('Error', 'Nombre, ancho y largo son obligatorios');
      return;
    }
    setLoading(true);
    try {
      await database.write(async () => {
        const nave = await database.get<Nave>('naves').create((n) => {
          (n as any)._raw.id = generateId();
          n.blockId = blockId!;
          n.name = name.trim();
          n.width = parseFloat(width) || 0;
          n.length = parseFloat(length) || 0;
          (n as any).updatedAt = Date.now();
        });
        await database.get<Sector>('sectors').create((s) => {
          (s as any)._raw.id = generateId();
          s.naveId = nave.id;
          s.position = 'HIGH';
          s.plasticType = null;
          (s as any).updatedAt = Date.now();
        });
        await database.get<Sector>('sectors').create((s) => {
          (s as any)._raw.id = generateId();
          s.naveId = nave.id;
          s.position = 'LOW';
          s.plasticType = null;
          (s as any).updatedAt = Date.now();
        });
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Input label="Nombre de la Nave *" value={name} onChangeText={setName} placeholder="Ej: Nave 1" />
        <Input label="Ancho (m) *" value={width} onChangeText={setWidth} keyboardType="decimal-pad" placeholder="6.5" />
        <Input label="Largo (m) *" value={length} onChangeText={setLength} keyboardType="decimal-pad" placeholder="80" />
        <Button label="Crear Nave" onPress={handleCreate} loading={loading} />
        <Button label="Cancelar" variant="ghost" onPress={() => router.back()} style={{ marginTop: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { padding: 20, gap: 8 } });
