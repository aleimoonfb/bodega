import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import database from '@/db';
import type Worker from '@/db/models/Worker';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';
import { Q } from '@nozbe/watermelondb';

export default function WorkersScreen() {
  useRequireRole(['ADMIN']);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sub = database
      .get<Worker>('workers')
      .query(Q.sortBy('name', Q.asc))
      .observe()
      .subscribe(setWorkers);
    return () => sub.unsubscribe();
  }, []);

  async function handleAdd() {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await database.write(async () => {
        await database.get<Worker>('workers').create((w) => {
          (w as any)._raw.id = generateId();
          w.name = newName.trim();
          w.isActive = true;
          (w as any).updatedAt = Date.now();
        });
      });
      setNewName('');
      setAdding(false);
    } catch (e: any) {
      Alert.alert('Error', e?.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(worker: Worker) {
    Alert.alert('Desactivar', `¿Desactivar a "${worker.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Desactivar',
        style: 'destructive',
        onPress: async () => {
          await database.write(async () => {
            await worker.update((w) => {
              w.isActive = false;
              (w as any).updatedAt = Date.now();
            });
          });
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <FlatList
        data={workers}
        keyExtractor={(w) => w.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          adding ? (
            <View style={styles.addForm}>
              <TextInput
                style={styles.addInput}
                value={newName}
                onChangeText={setNewName}
                placeholder="Nombre del trabajador"
                placeholderTextColor={Colors.textMuted}
                autoFocus
              />
              <Button label="Guardar" onPress={handleAdd} loading={saving} />
              <Button
                label="Cancelar"
                variant="ghost"
                onPress={() => { setAdding(false); setNewName(''); }}
              />
            </View>
          ) : (
            <Button label="+ Agregar Trabajador" onPress={() => setAdding(true)} style={styles.addBtn} />
          )
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.workerRow}>
              <Text style={[styles.workerName, !item.isActive && styles.inactive]}>
                {item.name}
                {!item.isActive && ' (inactivo)'}
              </Text>
              {item.isActive && (
                <TouchableOpacity onPress={() => handleDeactivate(item)}>
                  <Text style={styles.deactivate}>Desactivar</Text>
                </TouchableOpacity>
              )}
            </View>
          </Card>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 4 },
  addBtn: { marginBottom: 16 },
  addForm: { marginBottom: 16, gap: 8 },
  addInput: {
    height: 52,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 17,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  workerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  workerName: { fontSize: 17, fontWeight: '600', color: Colors.text },
  inactive: { color: Colors.textMuted },
  deactivate: { fontSize: 14, color: Colors.danger, fontWeight: '700' },
});
