import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { supabase } from '@/supabase/client';
import { useAuth } from '@/auth/AuthContext';
import database from '@/db';
import type User from '@/db/models/User';
import { saveSession } from '@/auth/pinAuth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const router = useRouter();

  async function handleLogin() {
    if (!email || !password) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      const { user: sbUser } = data;
      const users = await database.get<User>('users').query().fetch();
      const appUser = users.find((u) => u.supabaseId === sbUser.id);

      if (!appUser) throw new Error('Usuario no encontrado en el sistema');

      const session = { userId: appUser.id, role: appUser.role, name: appUser.name };
      await saveSession(session);
      setUser(session);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Acceso Administrador</Text>
        <Text style={styles.subtitle}>Panel de gestión web</Text>

        <Input
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          containerStyle={styles.input}
        />
        <Input
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          containerStyle={styles.input}
        />
        <Button
          label="Ingresar"
          onPress={handleLogin}
          loading={loading}
          disabled={!email || !password}
        />
        <Button
          label="Volver al PIN"
          variant="ghost"
          onPress={() => router.back()}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primary },
  container: {
    padding: 32,
    alignItems: 'stretch',
    justifyContent: 'center',
    minHeight: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textInverse,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.accentLight,
    marginBottom: 32,
  },
  input: { marginBottom: 16 },
});
