import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type Tool from '@/db/models/Tool';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';

const CATEGORIES = ['Fumigación', 'Corte', 'Riego', 'Electricidad', 'Manual', 'Otro'];
const STATUSES = [
  { value: 'AVAILABLE', label: 'Disponible' },
  { value: 'MAINTENANCE', label: 'En Mantenimiento' },
];

export default function NewToolScreen() {
  useRequireRole(['ADMIN', 'WAREHOUSE']);
  const router = useRouter();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [status, setStatus] = useState<'AVAILABLE' | 'MAINTENANCE'>('AVAILABLE');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim() || !sku.trim()) {
      Alert.alert('Error', 'Nombre y SKU son obligatorios');
      return;
    }
    setLoading(true);
    try {
      await database.write(async () => {
        await database.get<Tool>('tools').create((tool) => {
          (tool as any)._raw.id = generateId();
          tool.name = name.trim();
          tool.sku = sku.trim().toUpperCase();
          tool.category = category;
          tool.status = status;
          tool.isDeleted = false;
          (tool as any).updatedAt = Date.now();
        });
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo crear la herramienta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Input label="Nombre *" value={name} onChangeText={setName} placeholder="Ej: Tijera de poda" />
        <Input label="SKU / Código *" value={sku} onChangeText={setSku} placeholder="Ej: TJ-001" autoCapitalize="characters" />

        <Text style={styles.label}>Categoría</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, category === c && styles.chipActive]}
              onPress={() => setCategory(c)}
            >
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Estado inicial</Text>
        <View style={styles.chips}>
          {STATUSES.map((s) => (
            <TouchableOpacity
              key={s.value}
              style={[styles.chip, status === s.value && styles.chipActive]}
              onPress={() => setStatus(s.value as any)}
            >
              <Text style={[styles.chipText, status === s.value && styles.chipTextActive]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button label="Crear Herramienta" onPress={handleCreate} loading={loading} style={{ marginTop: 16 }} />
        <Button label="Cancelar" variant="ghost" onPress={() => router.back()} style={{ marginTop: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 4 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: Colors.textInverse },
});
