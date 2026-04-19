import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PinPad } from '@/components/ui/PinPad';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { validatePin, saveSession } from '@/auth/pinAuth';
import { useAuth } from '@/auth/AuthContext';
import { syncDatabase } from '@/db/sync';
import database from '@/db';

const MIN_PIN = 4;
const MAX_SYNC_RETRIES = 2;

export default function PinScreen() {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const { setUser } = useAuth();
  const router = useRouter();

  // Al montar: si la DB local está vacía, hacer sync inicial automático
  useEffect(() => {
    bootstrapIfEmpty();
  }, []);

  async function bootstrapIfEmpty() {
    try {
      const count = await database.get('users').query().fetchCount();
      console.log('[PIN] Users in local DB:', count);
      if (count === 0) {
        setSyncing(true);
        setSyncStatus('Descargando usuarios…');

        let success = false;
        for (let attempt = 1; attempt <= MAX_SYNC_RETRIES; attempt++) {
          try {
            console.log(`[PIN] Bootstrap sync attempt ${attempt}/${MAX_SYNC_RETRIES}`);
            await syncDatabase();
            const newCount = await database.get('users').query().fetchCount();
            console.log('[PIN] Users after sync:', newCount);
            if (newCount > 0) {
              success = true;
              break;
            }
          } catch (err: any) {
            console.warn(`[PIN] Sync attempt ${attempt} failed:`, err?.message);
            if (attempt < MAX_SYNC_RETRIES) {
              setSyncStatus(`Reintentando (${attempt + 1}/${MAX_SYNC_RETRIES})…`);
              await new Promise((r) => setTimeout(r, 2000));
            }
          }
        }

        if (!success) {
          const finalCount = await database.get('users').query().fetchCount();
          if (finalCount === 0) {
            console.warn('[PIN] Bootstrap sync completed but no users found');
          }
        }
      }
    } catch (err: any) {
      console.warn('[PIN] Bootstrap sync fallido:', err?.message ?? err);
    } finally {
      setSyncing(false);
      setSyncStatus('');
    }
  }

  async function handleLogin() {
    if (pin.length < MIN_PIN) return;
    setLoading(true);
    try {
      // Si aún no hay usuarios locales, intentar sync una vez más
      const count = await database.get('users').query().fetchCount();
      if (count === 0) {
        setSyncStatus('Sincronizando…');
        try {
          await syncDatabase();
        } catch {
          Alert.alert(
            'Sin datos locales',
            'No hay usuarios descargados en este dispositivo.\nConéctate a internet e inténtalo de nuevo.',
          );
          setPin('');
          return;
        } finally {
          setSyncStatus('');
        }
      }

      const session = await validatePin(pin);
      if (!session) {
        // Debug: log what we have
        const users = await database.get('users').query().fetch();
        console.log('[PIN] Validation failed. Users in DB:', users.length);
        users.forEach((u: any) => {
          console.log(`[PIN]   User: ${u.name}, role: ${u.role}, hash: ${u.pinHash?.substring(0, 12)}…`);
        });

        Alert.alert('PIN Incorrecto', 'El PIN ingresado no es válido.\nVerifica e intenta nuevamente.');
        setPin('');
        return;
      }
      await saveSession(session);
      setUser(session);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  // Pantalla de sincronización inicial
  if (syncing) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.logo}>🌿</Text>
          <Text style={styles.title}>FincaControl</Text>
          <ActivityIndicator
            size="large"
            color={Colors.accent}
            style={{ marginTop: 40 }}
          />
          <Text style={[styles.subtitle, { marginTop: 16 }]}>
            {syncStatus || 'Sincronizando datos iniciales…'}
          </Text>
          <Text style={styles.hint}>
            Esto solo ocurre la primera vez
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>🌿</Text>
          <Text style={styles.title}>FincaControl</Text>
          <Text style={styles.subtitle}>Ingresa tu PIN para continuar</Text>
        </View>

        <PinPad value={pin} maxLength={6} onChangeValue={setPin} />

        <Button
          label={syncStatus || 'Ingresar'}
          onPress={handleLogin}
          loading={loading || !!syncStatus}
          disabled={pin.length < MIN_PIN || !!syncStatus}
          style={styles.btn}
        />

        {Platform.OS === 'web' && (
          <Button
            label="Acceso Administrador"
            variant="ghost"
            onPress={() => router.push('/(auth)/login')}
            style={{ ...styles.btn, borderColor: Colors.accent }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primary },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 24,
  },
  header: { alignItems: 'center', marginBottom: 8 },
  logo: { fontSize: 56 },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.textInverse,
    letterSpacing: 1,
  },
  subtitle: { fontSize: 16, color: Colors.accentLight, marginTop: 8 },
  hint: { fontSize: 13, color: Colors.accentLight, opacity: 0.6 },
  btn: { width: '100%', maxWidth: 280 },
});
