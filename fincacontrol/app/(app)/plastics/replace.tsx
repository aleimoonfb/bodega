import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Q } from '@nozbe/watermelondb';
import database from '@/db';
import type Nave from '@/db/models/Nave';
import type Sector from '@/db/models/Sector';
import type PlasticRoll from '@/db/models/PlasticRoll';
import type NavePlasticHistory from '@/db/models/NavePlasticHistory';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Colors } from '@/constants/colors';
import { PLASTIC_TYPE_LABELS, ROLL_STATUS_LABELS } from '@/constants/enums';
import { useAuth } from '@/auth/AuthContext';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';

export default function ReplaceScreen() {
  useRequireRole(['WAREHOUSE', 'ADMIN']);
  const { naveId, sectorId } = useLocalSearchParams<{ naveId: string; sectorId: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [nave, setNave] = useState<Nave | null>(null);
  const [sector, setSector] = useState<Sector | null>(null);
  const [availableRolls, setAvailableRolls] = useState<PlasticRoll[]>([]);
  const [selected, setSelected] = useState<PlasticRoll | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!naveId || !sectorId) return;
    database.get<Nave>('naves').find(naveId).then(setNave);
    database.get<Sector>('sectors').find(sectorId).then(setSector);

    const sub = database
      .get<PlasticRoll>('plastic_rolls')
      .query(Q.where('status', 'IN_STOCK'))
      .observe()
      .subscribe(setAvailableRolls);
    return () => sub.unsubscribe();
  }, [naveId, sectorId]);

  async function handleReplace() {
    if (!selected || !nave || !sector || !user) return;
    setLoading(true);
    try {
      await database.write(async () => {
        const now = Date.now();

        // Close previous active histories for this nave
        const openHistories = await database
          .get<NavePlasticHistory>('nave_plastic_history')
          .query(Q.where('nave_id', naveId), Q.where('removed_at', null))
          .fetch();
        for (const h of openHistories) {
          await h.update((rec) => {
            rec.removedAt = now;
            (rec as any).updatedAt = now;
          });
        }

        // Create new history entry
        await database.get<NavePlasticHistory>('nave_plastic_history').create((h) => {
          (h as any)._raw.id = generateId();
          h.naveId = naveId!;
          h.sectorId = sectorId!;
          h.rollId = selected.id;
          h.installedAt = now;
          h.removedAt = null;
          h.installedBy = user.userId;
          (h as any).updatedAt = now;
        });

        // Deduct stock
        const newQty = selected.quantity - 1;
        await selected.update((r) => {
          r.quantity = newQty;
          r.status = newQty <= 0 ? 'DEPLETED' : 'IN_STOCK';
          (r as any).updatedAt = now;
        });

        // Update sector plastic type
        await sector.update((s) => {
          s.plasticType = selected.plasticType;
          (s as any).updatedAt = now;
        });
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo registrar el reemplazo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={styles.container}>
        <View style={styles.info}>
          <Text style={styles.label}>Nave: <Text style={styles.value}>{nave?.name ?? '...'}</Text></Text>
          <Text style={styles.label}>
            Sector: <Text style={styles.value}>{sector?.position === 'HIGH' ? 'Alta' : 'Baja'}</Text>
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Seleccionar rollo disponible</Text>

        <FlatList
          data={availableRolls}
          keyExtractor={(r) => r.id}
          style={{ flex: 1 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.rollItem, selected?.id === item.id && styles.rollSelected]}
              onPress={() => setSelected(item)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rollLot}>Lote: {item.lot}</Text>
                <Text style={styles.rollType}>{PLASTIC_TYPE_LABELS[item.plasticType]}</Text>
                <Text style={styles.rollQty}>Stock: {item.quantity}</Text>
              </View>
              <Badge status={item.status} label={ROLL_STATUS_LABELS[item.status]} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>Sin rollos disponibles en stock</Text>
          }
        />

        <View style={styles.footer}>
          <Button
            label="Confirmar Instalación"
            onPress={handleReplace}
            loading={loading}
            disabled={!selected}
          />
          <Button label="Cancelar" variant="ghost" onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  info: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: { fontSize: 14, color: Colors.textMuted, fontWeight: '600' },
  value: { color: Colors.text, fontWeight: '800' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  rollItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginBottom: 8,
    gap: 12,
  },
  rollSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '10' },
  rollLot: { fontSize: 15, fontWeight: '700', color: Colors.text },
  rollType: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  rollQty: { fontSize: 13, color: Colors.primary, fontWeight: '600', marginTop: 2 },
  empty: { textAlign: 'center', color: Colors.textMuted, padding: 24 },
  footer: { gap: 10, paddingTop: 10 },
});
