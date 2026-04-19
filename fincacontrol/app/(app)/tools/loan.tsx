import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import database from '@/db';
import type Tool from '@/db/models/Tool';
import type ToolLoan from '@/db/models/ToolLoan';
import type Worker from '@/db/models/Worker';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';
import { generateId } from '@/utils/uuid';
import { Q } from '@nozbe/watermelondb';
import { useRequireRole } from '@/auth/useRequireRole';

export default function LoanScreen() {
  useRequireRole(['WAREHOUSE', 'ADMIN']);
  const { toolId } = useLocalSearchParams<{ toolId: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [tool, setTool] = useState<Tool | null>(null);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!toolId) return;
    database.get<Tool>('tools').find(toolId).then(setTool);
    const sub = database
      .get<Worker>('workers')
      .query(Q.where('is_active', true), Q.sortBy('name', Q.asc))
      .observe()
      .subscribe(setWorkers);
    return () => sub.unsubscribe();
  }, [toolId]);

  const filtered = workers.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleLoan() {
    if (!selected || !tool || !user) return;
    setLoading(true);
    try {
      await database.write(async () => {
        await database.get<ToolLoan>('tool_loans').create((loan) => {
          (loan as any)._raw.id = generateId();
          loan.toolId = tool.id;
          loan.workerId = selected.id;
          loan.issuedBy = user.userId;
          loan.loanTime = Date.now();
          loan.returnTime = null;
          (loan as any).updatedAt = Date.now();
        });
        await tool.update((t) => {
          t.status = 'IN_USE';
          (t as any).updatedAt = Date.now();
        });
      });
      router.back();
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo registrar el préstamo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={styles.container}>
        {tool && (
          <View style={styles.toolInfo}>
            <Text style={styles.toolLabel}>Herramienta:</Text>
            <Text style={styles.toolName}>{tool.name}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Seleccionar trabajador</Text>
        <TextInput
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar trabajador..."
          placeholderTextColor={Colors.textMuted}
        />

        <FlatList
          data={filtered}
          keyExtractor={(w) => w.id}
          style={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.workerItem, selected?.id === item.id && styles.workerSelected]}
              onPress={() => setSelected(item)}
            >
              <Text style={[styles.workerName, selected?.id === item.id && styles.workerNameSelected]}>
                {item.name}
              </Text>
              {selected?.id === item.id && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {search ? 'Sin resultados' : 'Sin trabajadores registrados'}
            </Text>
          }
        />

        <View style={styles.footer}>
          {selected && (
            <Text style={styles.selectedLabel}>Seleccionado: {selected.name}</Text>
          )}
          <Button
            label="Confirmar Préstamo"
            onPress={handleLoan}
            loading={loading}
            disabled={!selected}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  toolInfo: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toolLabel: { fontSize: 13, color: Colors.textMuted, fontWeight: '600' },
  toolName: { fontSize: 18, fontWeight: '800', color: Colors.text, marginTop: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
  },
  search: {
    height: 52,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 17,
    color: Colors.text,
    backgroundColor: Colors.surface,
    marginBottom: 8,
  },
  list: { flex: 1 },
  workerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginBottom: 8,
  },
  workerSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  workerName: { flex: 1, fontSize: 17, color: Colors.text, fontWeight: '600' },
  workerNameSelected: { color: Colors.primary },
  checkmark: { fontSize: 20, color: Colors.primary },
  empty: { textAlign: 'center', color: Colors.textMuted, padding: 16 },
  footer: { gap: 10, paddingTop: 10 },
  selectedLabel: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
