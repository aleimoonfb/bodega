import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import database from '@/db';
import type PlasticRoll from '@/db/models/PlasticRoll';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';
import type { PlasticType } from '@/constants/enums';
import { PLASTIC_TYPE_LABELS } from '@/constants/enums';

const TYPES: PlasticType[] = ['FLAT', 'BICOLOR', 'THERMAL'];

export default function NewRollScreen() {
  useRequireRole(['ADMIN', 'WAREHOUSE']);
  const router = useRouter();
  const [lot, setLot] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [plasticType, setPlasticType] = useState<PlasticType>('FLAT');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!lot.trim()) return Alert.alert('Error', 'El lote es obligatorio');
    setLoading(true);
    try {
      await database.write(async () => {
        await database.get<PlasticRoll>('plastic_rolls').create((r) => {
          (r as any)._raw.id = generateId();
          r.lot = lot.trim();
          r.manufactureDate = Date.now();
          r.plasticType = plasticType;
          r.status = 'IN_STOCK';
          r.quantity = parseInt(quantity) || 1;
          (r as any).updatedAt = Date.now();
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
        <Input label="Número de Lote *" value={lot} onChangeText={setLot} placeholder="Ej: LOT-2026-001" autoCapitalize="characters" />
        <Input label="Cantidad" value={quantity} onChangeText={setQuantity} keyboardType="numeric" placeholder="1" />

        <Text style={styles.label}>Tipo de Plástico</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.chip, plasticType === t && styles.chipActive]}
              onPress={() => setPlasticType(t)}
            >
              <Text style={[styles.chipText, plasticType === t && styles.chipTextActive]}>
                {PLASTIC_TYPE_LABELS[t]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button label="Registrar Rollo" onPress={handleCreate} loading={loading} style={{ marginTop: 12 }} />
        <Button label="Cancelar" variant="ghost" onPress={() => router.back()} style={{ marginTop: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 4 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text, marginTop: 8, marginBottom: 8 },
  chips: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },
});
