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
import type Nave from '@/db/models/Nave';
import type Sector from '@/db/models/Sector';
import type NavePlasticHistory from '@/db/models/NavePlasticHistory';
import type PlasticRoll from '@/db/models/PlasticRoll';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { formatDate, formatDateTime } from '@/utils/dateFormat';
import { PLASTIC_TYPE_LABELS } from '@/constants/enums';
import { useAuth } from '@/auth/AuthContext';

const POSITION_LABELS = { HIGH: 'Alta', LOW: 'Baja' };

export default function NaveDetailScreen() {
  const { blockId, naveId } = useLocalSearchParams<{ blockId: string; naveId: string }>();
  const router = useRouter();
  const { role } = useAuth();

  const [nave, setNave] = useState<Nave | null>(null);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [history, setHistory] = useState<NavePlasticHistory[]>([]);
  const [rollMap, setRollMap] = useState<Record<string, PlasticRoll>>({});

  useEffect(() => {
    if (!naveId) return;
    database.get<Nave>('naves').find(naveId).then(setNave);

    const sectorSub = database
      .get<Sector>('sectors')
      .query(Q.where('nave_id', naveId))
      .observe()
      .subscribe(setSectors);

    const historySub = database
      .get<NavePlasticHistory>('nave_plastic_history')
      .query(Q.where('nave_id', naveId), Q.sortBy('installed_at', Q.desc))
      .observe()
      .subscribe(async (hs) => {
        const last3 = hs.slice(0, 3);
        setHistory(last3);
        const rollIds = [...new Set(last3.map((h) => h.rollId))];
        if (rollIds.length > 0) {
          const rolls = await database
            .get<PlasticRoll>('plastic_rolls')
            .query(Q.where('id', Q.oneOf(rollIds)))
            .fetch();
          const map: Record<string, PlasticRoll> = {};
          rolls.forEach((r) => (map[r.id] = r));
          setRollMap(map);
        }
      });

    return () => {
      sectorSub.unsubscribe();
      historySub.unsubscribe();
    };
  }, [naveId]);

  if (!nave) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Card>
          <Text style={styles.naveName}>{nave.name}</Text>
          <Text style={styles.dims}>{nave.width}m × {nave.length}m</Text>
        </Card>

        <Text style={styles.sectionTitle}>Sectores</Text>
        {sectors.map((sector) => (
          <Card key={sector.id}>
            <View style={styles.sectorRow}>
              <Text style={styles.sectorPos}>
                Sector {POSITION_LABELS[sector.position]}
              </Text>
              {sector.plasticType ? (
                <Badge status={sector.plasticType} label={PLASTIC_TYPE_LABELS[sector.plasticType]} />
              ) : (
                <Badge status="DEPLETED" label="Sin plástico" />
              )}
            </View>
            {(role === 'WAREHOUSE' || role === 'ADMIN') && (
              <Button
                label="Instalar / Reemplazar Plástico"
                variant="ghost"
                onPress={() =>
                  router.push({
                    pathname: '/(app)/plastics/replace',
                    params: { naveId, sectorId: sector.id },
                  })
                }
                style={{ marginTop: 10 }}
              />
            )}
          </Card>
        ))}

        <Text style={styles.sectionTitle}>Últimos 3 reemplazos</Text>
        {history.length === 0 ? (
          <Text style={styles.empty}>Sin historial de reemplazos</Text>
        ) : (
          history.map((h) => {
            const roll = rollMap[h.rollId];
            return (
              <Card key={h.id}>
                <Text style={styles.histItem}>
                  Lote: {roll?.lot ?? h.rollId.slice(0, 8)}
                </Text>
                <Text style={styles.histItem}>
                  Tipo: {roll ? PLASTIC_TYPE_LABELS[roll.plasticType] : '—'}
                </Text>
                <Text style={styles.histItem}>
                  Instalado: {formatDateTime(h.installedAt)}
                </Text>
                {h.removedAt && (
                  <Text style={styles.histItem}>
                    Retirado: {formatDateTime(h.removedAt)}
                  </Text>
                )}
                {!h.removedAt && (
                  <Badge status="INSTALLED" label="Activo" style={{ marginTop: 6 }} />
                )}
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 4 },
  naveName: { fontSize: 22, fontWeight: '800', color: Colors.text },
  dims: { fontSize: 14, color: Colors.textMuted, marginTop: 4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  sectorRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectorPos: { fontSize: 16, fontWeight: '700', color: Colors.text },
  empty: { color: Colors.textMuted, textAlign: 'center', padding: 16 },
  histItem: { fontSize: 14, color: Colors.textSecondary, marginBottom: 2 },
});
