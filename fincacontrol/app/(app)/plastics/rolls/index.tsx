import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type PlasticRoll from '@/db/models/PlasticRoll';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';
import { PLASTIC_TYPE_LABELS, ROLL_STATUS_LABELS } from '@/constants/enums';
import { formatDate } from '@/utils/dateFormat';

export default function RollsScreen() {
  const [rolls, setRolls] = useState<PlasticRoll[]>([]);
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    const sub = database
      .get<PlasticRoll>('plastic_rolls')
      .query()
      .observe()
      .subscribe(setRolls);
    return () => sub.unsubscribe();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <FlatList
        data={rolls}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="Sin rollos" subtitle="Registra rollos en el inventario" />}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.lot}>Lote: {item.lot}</Text>
                <Text style={styles.type}>{PLASTIC_TYPE_LABELS[item.plasticType]}</Text>
                {(item.widthM || item.lengthM) && (
                  <Text style={styles.dims}>
                    Medidas: {item.widthM ?? '—'}m × {item.lengthM ?? '—'}m
                  </Text>
                )}
                <Text style={styles.date}>Fab: {formatDate(item.manufactureDate)}</Text>
                <Text style={styles.qty}>Cantidad: {item.quantity}</Text>
              </View>
              <Badge status={item.status} label={ROLL_STATUS_LABELS[item.status]} />
            </View>
          </Card>
        )}
      />
      {(role === 'ADMIN' || role === 'WAREHOUSE') && (
        <View style={styles.fab}>
          <Button label="+ Nuevo Rollo" onPress={() => router.push('/(app)/plastics/rolls/new')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 80 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  info: { flex: 1 },
  lot: { fontSize: 16, fontWeight: '700', color: Colors.text },
  type: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  dims: { fontSize: 13, color: Colors.accent, fontWeight: '600', marginTop: 2 },
  date: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  qty: { fontSize: 14, fontWeight: '600', color: Colors.primary, marginTop: 4 },
  fab: { position: 'absolute', bottom: 20, left: 16, right: 16 },
});
