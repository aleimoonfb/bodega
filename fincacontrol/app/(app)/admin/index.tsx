import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import database from '@/db';
import type User from '@/db/models/User';
import type Worker from '@/db/models/Worker';
import type Tool from '@/db/models/Tool';
import type Generator from '@/db/models/Generator';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { useAuth } from '@/auth/AuthContext';
import { Q } from '@nozbe/watermelondb';

export default function AdminScreen() {
  useRequireRole(['ADMIN']);
  const router = useRouter();
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({
    users: 0,
    workers: 0,
    tools: 0,
    generators: 0,
  });

  useEffect(() => {
    Promise.all([
      database.get<User>('users').query().fetchCount(),
      database.get<Worker>('workers').query(Q.where('is_active', true)).fetchCount(),
      database.get<Tool>('tools').query(Q.where('is_deleted', false)).fetchCount(),
      database.get<Generator>('generators').query(Q.where('is_deleted', false)).fetchCount(),
    ]).then(([u, w, t, g]) =>
      setStats({ users: u, workers: w, tools: t, generators: g }),
    );
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.welcome}>Hola, {user?.name}</Text>
          <Text style={styles.role}>Administrador</Text>
        </View>

        <View style={styles.statsGrid}>
          {[
            { label: 'Usuarios', value: stats.users, color: Colors.primary },
            { label: 'Trabajadores', value: stats.workers, color: Colors.accent },
            { label: 'Herramientas', value: stats.tools, color: Colors.info },
            { label: 'Generadores', value: stats.generators, color: Colors.warning },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { borderLeftColor: stat.color }]}>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Gestión</Text>
        <Card onPress={() => router.push('/(app)/admin/users')}>
          <Text style={styles.menuItem}>Usuarios del sistema →</Text>
        </Card>
        <Card onPress={() => router.push('/(app)/admin/workers')}>
          <Text style={styles.menuItem}>Catálogo de trabajadores →</Text>
        </Card>

        <Button
          label="Cerrar Sesión"
          variant="danger"
          onPress={logout}
          style={{ marginTop: 24 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  header: { marginBottom: 8 },
  welcome: { fontSize: 24, fontWeight: '800', color: Colors.text },
  role: { fontSize: 14, color: Colors.textMuted, marginTop: 4 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 12,
  },
  statCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  statValue: { fontSize: 32, fontWeight: '900' },
  statLabel: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 8,
  },
  menuItem: { fontSize: 16, fontWeight: '600', color: Colors.primary },
});
