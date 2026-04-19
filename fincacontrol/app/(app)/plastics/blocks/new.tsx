import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type Block from '@/db/models/Block';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';

export default function NewBlockScreen() {
  useRequireRole(['ADMIN']);
  const router = useRouter();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return Alert.alert('Error', 'El nombre es obligatorio');
    setLoading(true);
    try {
      await database.write(async () => {
        await database.get<Block>('blocks').create((b) => {
          (b as any)._raw.id = generateId();
          b.name = name.trim();
          (b as any).updatedAt = Date.now();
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
        <Input label="Nombre del Bloque *" value={name} onChangeText={setName} placeholder="Ej: Bloque A" />
        <Button label="Crear Bloque" onPress={handleCreate} loading={loading} />
        <Button label="Cancelar" variant="ghost" onPress={() => router.back()} style={{ marginTop: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { padding: 20, gap: 8 } });
