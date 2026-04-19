import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PinPad } from '@/components/ui/PinPad';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { validatePin, saveSession } from '@/auth/pinAuth';
import { useAuth } from '@/auth/AuthContext';

const MIN_PIN = 4;

export default function PinScreen() {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const router = useRouter();

  async function handleLogin() {
    if (pin.length < MIN_PIN) return;
    setLoading(true);
    try {
      const session = await validatePin(pin);
      if (!session) {
        Alert.alert('PIN Incorrecto', 'El PIN ingresado no es válido.');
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
          label="Ingresar"
          onPress={handleLogin}
          loading={loading}
          disabled={pin.length < MIN_PIN}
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
  btn: { width: '100%', maxWidth: 280 },
});
