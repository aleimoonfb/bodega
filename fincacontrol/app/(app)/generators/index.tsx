import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Q } from '@nozbe/watermelondb';
import database from '@/db';
import type Generator from '@/db/models/Generator';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SyncStatusBar } from '@/components/ui/SyncStatusBar';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';
import { minutesToHoursLabel } from '@/utils/horometer';
import { needsMaintenance } from '@/hooks/useMaintenance';

export default function GeneratorsScreen() {
  const [generators, setGenerators] = useState<Generator[]>([]);
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    const sub = database
      .get<Generator>('generators')
      .query(Q.where('is_deleted', false))
      .observe()
      .subscribe(setGenerators);
    return () => sub.unsubscribe();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <SyncStatusBar />
      <FlatList
        data={generators}
        keyExtractor={(g) => g.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Sin generadores"
            subtitle="El administrador puede agregar generadores"
          />
        }
        renderItem={({ item }) => {
          const alert = needsMaintenance(item);
          return (
            <Card onPress={() => router.push(`/(app)/generators/${item.id}`)}>
              <View style={styles.header}>
                <View style={styles.titleRow}>
                  <Text style={styles.code}>{item.code}</Text>
                  {alert && (
                    <View style={styles.alertBadge}>
                      <Text style={styles.alertText}>⚠️ Mantenimiento</Text>
                    </View>
                  )}
                </View>
                <Badge
                  status={item.isRunning ? 'RUNNING' : 'STOPPED'}
                  label={item.isRunning ? 'Encendido' : 'Apagado'}
                />
              </View>
              <Text style={styles.brand}>{item.brand} · {item.farm}</Text>
              <Text style={styles.horometer}>
                Horómetro: {minutesToHoursLabel(item.totalHorometer)}
              </Text>
            </Card>
          );
        }}
      />

      {role === 'ADMIN' && (
        <View style={styles.fab}>
          <Button label="+ Nuevo" onPress={() => router.push('/(app)/generators/new')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 80 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  code: { fontSize: 20, fontWeight: '800', color: Colors.text },
  alertBadge: {
    backgroundColor: Colors.danger + '20',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  alertText: { fontSize: 11, color: Colors.danger, fontWeight: '700' },
  brand: { fontSize: 14, color: Colors.textSecondary },
  horometer: { fontSize: 14, color: Colors.textMuted, marginTop: 4 },
  fab: { position: 'absolute', bottom: 20, right: 16, left: 16 },
});
