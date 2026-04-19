import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type Block from '@/db/models/Block';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';

export default function BlocksScreen() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    const sub = database.get<Block>('blocks').query().observe().subscribe(setBlocks);
    return () => sub.unsubscribe();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <FlatList
        data={blocks}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="Sin bloques" />}
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/(app)/plastics/blocks/${item.id}`)}>
            <Text style={styles.name}>{item.name}</Text>
          </Card>
        )}
      />
      {role === 'ADMIN' && (
        <View style={styles.fab}>
          <Button label="+ Nuevo Bloque" onPress={() => router.push('/(app)/plastics/blocks/new')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 80 },
  name: { fontSize: 20, fontWeight: '800', color: Colors.text },
  fab: { position: 'absolute', bottom: 20, left: 16, right: 16 },
});
