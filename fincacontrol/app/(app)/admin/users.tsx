import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import database from '@/db';
import type User from '@/db/models/User';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';
import { hashPin } from '@/auth/pinAuth';
import { ROLE_LABELS } from '@/constants/enums';
import type { UserRole } from '@/constants/enums';
import { supabase } from '@/supabase/client';

const ROLES: UserRole[] = ['ADMIN', 'GUARD', 'WAREHOUSE'];

export default function UsersScreen() {
  useRequireRole(['ADMIN']);
  const [users, setUsers] = useState<User[]>([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('GUARD');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sub = database.get<User>('users').query().observe().subscribe(setUsers);
    return () => sub.unsubscribe();
  }, []);

  async function handleAdd() {
    if (!newName.trim() || !newEmail.trim() || newPin.length < 4) {
      Alert.alert('Error', 'Nombre, email y PIN (mínimo 4 dígitos) son requeridos');
      return;
    }
    setSaving(true);
    try {
      const { data, error } = await supabase.auth.admin.createUser({
        email: newEmail.trim(),
        password: generateId().slice(0, 12),
        email_confirm: true,
      });
      if (error) throw error;

      const pinHash = await hashPin(newPin);
      const supabaseUserId = data.user.id;

      await database.write(async () => {
        await database.get<User>('users').create((u) => {
          (u as any)._raw.id = generateId();
          u.supabaseId = supabaseUserId;
          u.name = newName.trim();
          u.role = newRole;
          u.pinHash = pinHash;
          (u as any).updatedAt = Date.now();
        });
      });

      setAdding(false);
      setNewName('');
      setNewEmail('');
      setNewPin('');
      setNewRole('GUARD');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo crear el usuario');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      {adding ? (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.formTitle}>Nuevo Usuario</Text>
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            placeholder="Nombre completo"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={newEmail}
            onChangeText={setNewEmail}
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={newPin}
            onChangeText={setNewPin}
            placeholder="PIN (4-6 dígitos)"
            keyboardType="numeric"
            maxLength={6}
            secureTextEntry
            placeholderTextColor={Colors.textMuted}
          />
          <Text style={styles.label}>Rol</Text>
          <View style={styles.chips}>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.chip, newRole === r && styles.chipActive]}
                onPress={() => setNewRole(r)}
              >
                <Text style={[styles.chipText, newRole === r && styles.chipTextActive]}>
                  {ROLE_LABELS[r]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button label="Crear Usuario" onPress={handleAdd} loading={saving} />
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={() => setAdding(false)}
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(u) => u.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Button label="+ Nuevo Usuario" onPress={() => setAdding(true)} style={styles.addBtn} />
          }
          renderItem={({ item }) => (
            <Card>
              <View style={styles.userRow}>
                <View>
                  <Text style={styles.userName}>{item.name}</Text>
                </View>
                <Badge status={item.role} label={ROLE_LABELS[item.role]} />
              </View>
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 4 },
  addBtn: { marginBottom: 16 },
  form: { padding: 20, gap: 12 },
  formTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 17,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },
  userRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { fontSize: 17, fontWeight: '700', color: Colors.text },
});
