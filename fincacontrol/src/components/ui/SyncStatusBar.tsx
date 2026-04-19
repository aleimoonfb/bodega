import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/colors';
import { useSync } from '@/hooks/useSync';
import { formatTime } from '@/utils/dateFormat';

export function SyncStatusBar() {
  const { sync, syncing, lastSynced, error } = useSync();

  return (
    <View style={styles.bar}>
      {syncing ? (
        <ActivityIndicator size="small" color={Colors.accent} />
      ) : (
        <View style={[styles.dot, error ? styles.dotError : styles.dotOk]} />
      )}
      <Text style={styles.text}>
        {syncing
          ? 'Sincronizando...'
          : error
          ? 'Error de sync'
          : lastSynced
          ? `Sync: ${formatTime(lastSynced)}`
          : 'Sin sync'}
      </Text>
      {!syncing && (
        <TouchableOpacity onPress={sync} style={styles.btn}>
          <Text style={styles.btnText}>Sync</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: Colors.primaryDark,
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotOk: { backgroundColor: Colors.accent },
  dotError: { backgroundColor: Colors.danger },
  text: { flex: 1, fontSize: 12, color: Colors.textInverse },
  btn: { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: Colors.primaryLight, borderRadius: 6 },
  btnText: { fontSize: 12, color: Colors.textInverse, fontWeight: '700' },
});
