import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type Block from '@/db/models/Block';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SyncStatusBar } from '@/components/ui/SyncStatusBar';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';

export default function PlasticsScreen() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    const sub = database
      .get<Block>('blocks')
      .query()
      .observe()
      .subscribe(setBlocks);
    return () => sub.unsubscribe();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <SyncStatusBar />
      <View style={styles.header}>
        <Button
          label="Ver Bloques"
          variant="ghost"
          onPress={() => router.push('/(app)/plastics/blocks')}
        />
        <Button
          label="Inventario Rollos"
          variant="ghost"
          onPress={() => router.push('/(app)/plastics/rolls')}
        />
      </View>

      <FlatList
        data={blocks}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Bloques registrados</Text>}
        ListEmptyComponent={
          <EmptyState
            title="Sin bloques"
            subtitle="El administrador puede crear bloques e invernaderos"
          />
        }
        renderItem={({ item }) => (
          <Card
            onPress={() => router.push(`/(app)/plastics/blocks/${item.id}`)}
          >
            <Text style={styles.blockName}>{item.name}</Text>
            <Text style={styles.tap}>Toca para ver naves →</Text>
          </Card>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  list: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textMuted,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  blockName: { fontSize: 20, fontWeight: '800', color: Colors.text },
  tap: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
});
