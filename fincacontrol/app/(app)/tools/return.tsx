import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import database from '@/db';
import type ToolLoan from '@/db/models/ToolLoan';
import type Tool from '@/db/models/Tool';
import type Worker from '@/db/models/Worker';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { formatDateTime } from '@/utils/dateFormat';
import { useRequireRole } from '@/auth/useRequireRole';

export default function ReturnScreen() {
  useRequireRole(['WAREHOUSE', 'ADMIN']);
  const { loanId } = useLocalSearchParams<{ loanId: string }>();
  const router = useRouter();

  const [loan, setLoan] = useState<ToolLoan | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [worker, setWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loanId) return;
    database.get<ToolLoan>('tool_loans').find(loanId).then(async (l) => {
      setLoan(l);
      const [t, w] = await Promise.all([
        database.get<Tool>('tools').find(l.toolId),
        database.get<Worker>('workers').find(l.workerId),
      ]);
      setTool(t);
      setWorker(w);
    });
  }, [loanId]);

  async function handleReturn() {
    if (!loan || !tool) return;
    setLoading(true);
    try {
      await database.write(async () => {
        await loan.update((l) => {
          l.returnTime = Date.now();
          (l as any).updatedAt = Date.now();
        });
        await tool.update((t) => {
          t.status = 'AVAILABLE';
          (t as any).updatedAt = Date.now();
        });
      });
      router.back();
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo registrar la devolución');
    } finally {
      setLoading(false);
    }
  }

  if (!loan || !tool) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={styles.container}>
        <Card>
          <Text style={styles.sectionLabel}>Herramienta</Text>
          <Text style={styles.toolName}>{tool.name}</Text>
          <Text style={styles.sku}>SKU: {tool.sku}</Text>
        </Card>

        <Card>
          <Text style={styles.sectionLabel}>Trabajador</Text>
          <Text style={styles.workerName}>{worker?.name ?? '—'}</Text>
          <Text style={styles.loanTime}>
            Prestado el: {formatDateTime(loan.loanTime)}
          </Text>
          <Text style={styles.elapsed}>
            Tiempo transcurrido:{' '}
            {Math.floor((Date.now() - loan.loanTime) / 3600000)}h{' '}
            {Math.floor(((Date.now() - loan.loanTime) % 3600000) / 60000)}m
          </Text>
        </Card>

        <View style={styles.footer}>
          <Button
            label="Confirmar Devolución"
            variant="secondary"
            onPress={handleReturn}
            loading={loading}
          />
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => router.back()}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8 },
  sectionLabel: { fontSize: 13, color: Colors.textMuted, fontWeight: '700', textTransform: 'uppercase' },
  toolName: { fontSize: 20, fontWeight: '800', color: Colors.text, marginTop: 4 },
  sku: { fontSize: 14, color: Colors.textMuted, marginTop: 2 },
  workerName: { fontSize: 18, fontWeight: '700', color: Colors.text, marginTop: 4 },
  loanTime: { fontSize: 14, color: Colors.textSecondary, marginTop: 6 },
  elapsed: { fontSize: 14, color: Colors.primary, fontWeight: '600', marginTop: 4 },
  footer: { marginTop: 16, gap: 10 },
});
