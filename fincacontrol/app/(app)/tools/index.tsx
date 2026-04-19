import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type Tool from '@/db/models/Tool';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';
import { TOOL_STATUS_LABELS } from '@/constants/enums';
import { SyncStatusBar } from '@/components/ui/SyncStatusBar';
import { Q } from '@nozbe/watermelondb';

type Filter = 'ALL' | 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE';

export default function ToolsScreen() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [filter, setFilter] = useState<Filter>('ALL');
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    let query = database.get<Tool>('tools').query(Q.where('is_deleted', false));
    const sub = query.observe().subscribe(setTools);
    return () => sub.unsubscribe();
  }, []);

  const filtered = filter === 'ALL' ? tools : tools.filter((t) => t.status === filter);

  return (
    <SafeAreaView style={styles.safe}>
      <SyncStatusBar />
      <View style={styles.filters}>
        {(['ALL', 'AVAILABLE', 'IN_USE', 'MAINTENANCE'] as Filter[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'ALL' ? 'Todas' : TOOL_STATUS_LABELS[f]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Sin herramientas"
            subtitle="Agrega herramientas con el botón +"
          />
        }
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/(app)/tools/${item.id}`)}>
            <View style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sku}>SKU: {item.sku}</Text>
                <Text style={styles.category}>{item.category}</Text>
              </View>
              <Badge status={item.status} />
            </View>
          </Card>
        )}
      />

      {(role === 'ADMIN' || role === 'WAREHOUSE') && (
        <View style={styles.fab}>
          <Button label="+ Nueva" onPress={() => router.push('/(app)/tools/new')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  filterActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  filterTextActive: { color: Colors.textInverse },
  list: { padding: 16, paddingBottom: 80 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: '700', color: Colors.text },
  sku: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  category: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  fab: { position: 'absolute', bottom: 20, right: 16, left: 16 },
});
