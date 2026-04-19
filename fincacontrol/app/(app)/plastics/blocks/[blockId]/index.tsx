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
    // Guard: expo-router can pass "index" as blockId due to route collision
    const isValidId = blockId.length > 8 && blockId !== 'index';
    if (!isValidId) return;

    database
      .get<Block>('blocks')
      .find(blockId)
      .then(setBlock)
      .catch((err) => {
        console.warn('[BlockDetail] Block not found:', blockId, err?.message);
      });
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
  footer: { padding: 16, paddingTop: 8 },
});
