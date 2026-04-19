import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Q } from '@nozbe/watermelondb';
import database from '@/db';
import type Generator from '@/db/models/Generator';
import type GeneratorLog from '@/db/models/GeneratorLog';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { minutesToHoursLabel } from '@/utils/horometer';
import { formatDateTime } from '@/utils/dateFormat';
import { useMaintenanceStatus } from '@/hooks/useMaintenance';
import { useAuth } from '@/auth/AuthContext';

function GeneratorDetailContent({ generator }: { generator: Generator }) {
  const router = useRouter();
  const { role } = useAuth();
  const [logs, setLogs] = useState<GeneratorLog[]>([]);
  const { overdue, totalHours, remaining } = useMaintenanceStatus(generator);

  useEffect(() => {
    const sub = database
      .get<GeneratorLog>('generator_logs')
      .query(
        Q.where('generator_id', generator.id),
        Q.sortBy('start_time', Q.desc),
      )
      .observe()
      .subscribe(setLogs);
    return () => sub.unsubscribe();
  }, [generator.id]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Card>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.code}>{generator.code}</Text>
              <Text style={styles.brand}>{generator.brand} · {generator.farm}</Text>
            </View>
            <Badge
              status={generator.isRunning ? 'RUNNING' : 'STOPPED'}
              label={generator.isRunning ? 'Encendido' : 'Apagado'}
            />
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{minutesToHoursLabel(generator.totalHorometer)}</Text>
              <Text style={styles.statLabel}>Horómetro total</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, overdue && styles.dangerText]}>
                {overdue ? '¡Vencido!' : `${remaining}h restantes`}
              </Text>
              <Text style={styles.statLabel}>Para mantenimiento</Text>
            </View>
          </View>
          {overdue && (
            <View style={styles.alertBar}>
              <Text style={styles.alertText}>
                ⚠️ Este generador requiere mantenimiento urgente
              </Text>
            </View>
          )}
        </Card>

        {(role === 'GUARD' || role === 'ADMIN') && (
          <View style={styles.actions}>
            {!generator.isRunning ? (
              <Button
                label="⚡ Encender Generador"
                onPress={() =>
                  router.push({ pathname: '/(app)/generators/start', params: { generatorId: generator.id } })
                }
              />
            ) : (
              <Button
                label="⏹ Apagar Generador"
                variant="danger"
                onPress={() =>
                  router.push({ pathname: '/(app)/generators/stop', params: { generatorId: generator.id } })
                }
              />
            )}
          </View>
        )}

        <Text style={styles.historyTitle}>Historial de operación</Text>
        {logs.length === 0 ? (
          <Text style={styles.empty}>Sin registros operativos</Text>
        ) : (
          logs.map((log) => (
            <Card key={log.id}>
              <Text style={styles.logTime}>Encendido: {formatDateTime(log.startTime)}</Text>
              {log.endTime ? (
                <>
                  <Text style={styles.logTime}>Apagado: {formatDateTime(log.endTime)}</Text>
                  <Text style={styles.minutes}>Tiempo: {minutesToHoursLabel(log.minutesAdded ?? 0)}</Text>
                </>
              ) : (
                <Badge status="RUNNING" label="En operación" style={{ marginTop: 6 }} />
              )}
              {log.gpsLat && log.gpsLon && (
                <Text style={styles.gps}>
                  GPS: {log.gpsLat.toFixed(6)}, {log.gpsLon.toFixed(6)}
                </Text>
              )}
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function GeneratorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [generator, setGenerator] = useState<Generator | null>(null);

  useEffect(() => {
    if (!id) return;
    const sub = database.get<Generator>('generators').findAndObserve(id).subscribe(setGenerator);
    return () => sub.unsubscribe();
  }, [id]);

  if (!generator) return null;
  return <GeneratorDetailContent generator={generator} />;
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  code: { fontSize: 22, fontWeight: '800', color: Colors.text },
  brand: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 16, marginTop: 16 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  statLabel: { fontSize: 12, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
  dangerText: { color: Colors.danger },
  alertBar: {
    backgroundColor: Colors.danger + '15',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  alertText: { color: Colors.danger, fontWeight: '700', textAlign: 'center' },
  actions: { gap: 8 },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 8,
  },
  empty: { color: Colors.textMuted, textAlign: 'center', padding: 16 },
  logTime: { fontSize: 14, color: Colors.textSecondary },
  minutes: { fontSize: 15, fontWeight: '700', color: Colors.primary, marginTop: 4 },
  gps: { fontSize: 11, color: Colors.textMuted, marginTop: 4 },
});
