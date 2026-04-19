import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Q } from '@nozbe/watermelondb';
import database from '@/db';
import type Block from '@/db/models/Block';
import type Nave from '@/db/models/Nave';
import type NavePlasticHistory from '@/db/models/NavePlasticHistory';
import { BlockGrid } from '@/components/plastics/BlockGrid';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';

export default function BlockDetailScreen() {
  const { blockId } = useLocalSearchParams<{ blockId: string }>();
  const router = useRouter();
  const { role } = useAuth();

  const [block, setBlock] = useState<Block | null>(null);
  const [naves, setNaves] = useState<Nave[]>([]);
  const [activeNaveIds, setActiveNaveIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!blockId) return;
    database.get<Block>('blocks').find(blockId).then(setBlock);
    const sub = database
      .get<Nave>('naves')
      .query(Q.where('block_id', blockId), Q.sortBy('name', Q.asc))
      .observe()
      .subscribe(async (ns) => {
        setNaves(ns);
        if (ns.length > 0) {
          const histories = await database
            .get<NavePlasticHistory>('nave_plastic_history')
            .query(
              Q.where('nave_id', Q.oneOf(ns.map((n) => n.id))),
              Q.where('removed_at', null),
            )
            .fetch();
          setActiveNaveIds(new Set(histories.map((h) => h.naveId)));
        }
      });
    return () => sub.unsubscribe();
  }, [blockId]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>{block?.name ?? '...'}</Text>
          <Text style={styles.subtitle}>{naves.length} nave(s)</Text>
        </View>

        {naves.length > 0 ? (
          <BlockGrid
            naves={naves}
            activeNaveIds={activeNaveIds}
            onNavePress={(nave) =>
              router.push(`/(app)/plastics/blocks/${blockId}/${nave.id}`)
            }
          />
        ) : (
          <Text style={styles.empty}>Sin naves. Agrega la primera.</Text>
        )}

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: Colors.statusAvailable + '55' }]} />
            <Text style={styles.legendText}>Con plástico activo</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: Colors.surfaceVariant }]} />
            <Text style={styles.legendText}>Sin plástico</Text>
          </View>
        </View>

        {role === 'ADMIN' && (
          <View style={styles.footer}>
            <Button
              label="+ Nueva Nave"
              onPress={() => router.push(`/(app)/plastics/blocks/${blockId}/new-nave`)}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: 16 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: 14, color: Colors.textMuted, marginTop: 4 },
  empty: { textAlign: 'center', color: Colors.textMuted, padding: 32 },
  legend: {
    flexDirection: 'row',
    gap: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 16, height: 16, borderRadius: 4, borderWidth: 1, borderColor: Colors.border },
  legendText: { fontSize: 13, color: Colors.textSecondary },
  footer: { padding: 16, paddingTop: 8 },
});
