import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import database from '@/db';
import type Tool from '@/db/models/Tool';
import type ToolLoan from '@/db/models/ToolLoan';
import type Worker from '@/db/models/Worker';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { formatDateTime } from '@/utils/dateFormat';
import { useAuth } from '@/auth/AuthContext';
import { Q } from '@nozbe/watermelondb';

export default function ToolDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { role } = useAuth();
  const [tool, setTool] = useState<Tool | null>(null);
  const [loans, setLoans] = useState<ToolLoan[]>([]);
  const [workers, setWorkers] = useState<Record<string, Worker>>({});

  useEffect(() => {
    if (!id) return;
    const toolSub = database.get<Tool>('tools').findAndObserve(id).subscribe(setTool);
    const loanSub = database
      .get<ToolLoan>('tool_loans')
      .query(Q.where('tool_id', id), Q.sortBy('loan_time', Q.desc))
      .observe()
      .subscribe(async (ls) => {
        setLoans(ls);
        const wIds = [...new Set(ls.map((l) => l.workerId))];
        const ws = await database.get<Worker>('workers').query(Q.where('id', Q.oneOf(wIds))).fetch();
        const map: Record<string, Worker> = {};
        ws.forEach((w) => (map[w.id] = w));
        setWorkers(map);
      });
    return () => {
      toolSub.unsubscribe();
      loanSub.unsubscribe();
    };
  }, [id]);

  async function handleDelete() {
    Alert.alert('Dar de baja', `¿Dar de baja "${tool?.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Dar de baja',
        style: 'destructive',
        onPress: async () => {
          await database.write(async () => {
            await tool!.update((t) => {
              t.isDeleted = true;
              (t as any).updatedAt = Date.now();
            });
          });
          router.back();
        },
      },
    ]);
  }

  if (!tool) return null;
  const activeLoan = loans.find((l) => l.returnTime === null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Card>
          <Text style={styles.toolName}>{tool.name}</Text>
          <Text style={styles.sku}>SKU: {tool.sku}</Text>
          <Text style={styles.category}>Categoría: {tool.category}</Text>
          <Badge status={tool.status} style={{ marginTop: 10 }} />
        </Card>

        {(role === 'WAREHOUSE' || role === 'ADMIN') && (
          <View style={styles.actions}>
            {tool.status === 'AVAILABLE' ? (
              <Button
                label="Registrar Préstamo"
                onPress={() => router.push({ pathname: '/(app)/tools/loan', params: { toolId: id } })}
              />
            ) : tool.status === 'IN_USE' && activeLoan ? (
              <Button
                label="Registrar Devolución"
                variant="secondary"
                onPress={() => router.push({ pathname: '/(app)/tools/return', params: { loanId: activeLoan.id } })}
              />
            ) : null}
            {role === 'ADMIN' && (
              <Button label="Dar de Baja" variant="danger" onPress={handleDelete} style={{ marginTop: 8 }} />
            )}
          </View>
        )}

        <Text style={styles.historyTitle}>Historial de Préstamos</Text>
        {loans.length === 0 ? (
          <Text style={styles.empty}>Sin préstamos registrados</Text>
        ) : (
          loans.map((loan) => (
            <Card key={loan.id}>
              <Text style={styles.workerName}>
                {workers[loan.workerId]?.name ?? 'Trabajador desconocido'}
              </Text>
              <Text style={styles.loanTime}>Salida: {formatDateTime(loan.loanTime)}</Text>
              {loan.returnTime ? (
                <Text style={styles.returnTime}>Retorno: {formatDateTime(loan.returnTime)}</Text>
              ) : (
                <Badge status="IN_USE" label="Activo" style={{ marginTop: 6 }} />
              )}
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 4 },
  toolName: { fontSize: 22, fontWeight: '800', color: Colors.text },
  sku: { fontSize: 14, color: Colors.textMuted, marginTop: 4 },
  category: { fontSize: 15, color: Colors.textSecondary, marginTop: 4 },
  actions: { gap: 4, marginTop: 8 },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  empty: { color: Colors.textMuted, textAlign: 'center', padding: 16 },
  workerName: { fontSize: 16, fontWeight: '700', color: Colors.text },
  loanTime: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  returnTime: { fontSize: 13, color: Colors.statusAvailable, marginTop: 2 },
});
