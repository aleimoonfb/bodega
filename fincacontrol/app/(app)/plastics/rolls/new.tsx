import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import database from '@/db';
import type PlasticRoll from '@/db/models/PlasticRoll';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRequireRole } from '@/auth/useRequireRole';
import { generateId } from '@/utils/uuid';
import type { PlasticType } from '@/constants/enums';
import { PLASTIC_TYPE_LABELS } from '@/constants/enums';
import { formatDate } from '@/utils/dateFormat';

const TYPES: PlasticType[] = ['FLAT', 'BICOLOR', 'THERMAL'];

export default function NewRollScreen() {
  useRequireRole(['ADMIN', 'WAREHOUSE']);
  const router = useRouter();

  const [lot, setLot] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [plasticType, setPlasticType] = useState<PlasticType>('FLAT');
  const [widthM, setWidthM] = useState('');
  const [lengthM, setLengthM] = useState('');
  const [installDate, setInstallDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);

  // Simple date input via text (DD/MM/YYYY) — avoids needing DateTimePicker dependency
  const [dateText, setDateText] = useState('');

  function handleDateInput(text: string) {
    // Auto-format: add slashes at positions 2 and 5
    let clean = text.replace(/[^\d]/g, '');
    if (clean.length > 8) clean = clean.slice(0, 8);
    let formatted = '';
    for (let i = 0; i < clean.length; i++) {
      if (i === 2 || i === 4) formatted += '/';
      formatted += clean[i];
    }
    setDateText(formatted);

    // Parse when complete (DD/MM/YYYY)
    if (clean.length === 8) {
      const day = parseInt(clean.slice(0, 2));
      const month = parseInt(clean.slice(2, 4)) - 1;
      const year = parseInt(clean.slice(4, 8));
      const parsed = new Date(year, month, day);
      if (!isNaN(parsed.getTime()) && parsed.getFullYear() >= 2020) {
        setInstallDate(parsed);
      } else {
        setInstallDate(null);
      }
    } else {
      setInstallDate(null);
    }
  }

  async function handleCreate() {
    if (!lot.trim()) return Alert.alert('Error', 'El lote es obligatorio');
    if (widthM && (parseFloat(widthM) <= 0 || isNaN(parseFloat(widthM)))) {
      return Alert.alert('Error', 'El ancho debe ser un número positivo');
    }
    if (lengthM && (parseFloat(lengthM) <= 0 || isNaN(parseFloat(lengthM)))) {
      return Alert.alert('Error', 'El largo debe ser un número positivo');
    }
    setLoading(true);
    try {
      await database.write(async () => {
        await database.get<PlasticRoll>('plastic_rolls').create((r) => {
          (r as any)._raw.id = generateId();
          r.lot = lot.trim();
          r.manufactureDate = Date.now();
          r.plasticType = plasticType;
          r.status = 'IN_STOCK';
          r.quantity = parseInt(quantity) || 1;
          r.widthM = widthM ? parseFloat(widthM) : null;
          r.lengthM = lengthM ? parseFloat(lengthM) : null;
          r.installDate = installDate ? installDate.getTime() : null;
          (r as any).updatedAt = Date.now();
        });
      });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo registrar el rollo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* --- Section: Basic Info --- */}
        <Text style={styles.sectionTitle}>📋 Información del Rollo</Text>

        <Input
          label="Número de Lote *"
          value={lot}
          onChangeText={setLot}
          placeholder="Ej: LOT-2026-001"
          autoCapitalize="characters"
        />
        <Input
          label="Cantidad de rollos"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
          placeholder="1"
        />

        {/* --- Section: Plastic Type --- */}
        <Text style={styles.sectionTitle}>🎨 Tipo de Plástico</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.chip, plasticType === t && styles.chipActive]}
              onPress={() => setPlasticType(t)}
            >
              <Text
                style={[
                  styles.chipText,
                  plasticType === t && styles.chipTextActive,
                ]}
              >
                {PLASTIC_TYPE_LABELS[t]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* --- Section: Dimensions --- */}
        <Text style={styles.sectionTitle}>📐 Medidas del Rollo</Text>
        <View style={styles.row}>
          <View style={styles.halfField}>
            <Input
              label="Ancho (metros)"
              value={widthM}
              onChangeText={setWidthM}
              keyboardType="decimal-pad"
              placeholder="Ej: 7.5"
            />
          </View>
          <View style={styles.halfField}>
            <Input
              label="Largo (metros)"
              value={lengthM}
              onChangeText={setLengthM}
              keyboardType="decimal-pad"
              placeholder="Ej: 100"
            />
          </View>
        </View>

        {/* --- Section: Install Date --- */}
        <Text style={styles.sectionTitle}>📅 Fecha de Instalación</Text>
        <Text style={styles.hint}>
          Opcional. Déjalo vacío si el rollo aún no fue instalado.
        </Text>
        <Input
          label="Fecha (DD/MM/AAAA)"
          value={dateText}
          onChangeText={handleDateInput}
          keyboardType="numeric"
          placeholder="Ej: 15/03/2026"
          maxLength={10}
        />
        {installDate && (
          <View style={styles.dateBadge}>
            <Text style={styles.dateBadgeText}>
              ✓ Fecha seleccionada: {formatDate(installDate)}
            </Text>
          </View>
        )}

        {/* --- Summary --- */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Resumen</Text>
          <Text style={styles.summaryLine}>Lote: {lot || '—'}</Text>
          <Text style={styles.summaryLine}>Tipo: {PLASTIC_TYPE_LABELS[plasticType]}</Text>
          <Text style={styles.summaryLine}>Cantidad: {quantity || '1'}</Text>
          {widthM || lengthM ? (
            <Text style={styles.summaryLine}>
              Medidas: {widthM || '—'}m × {lengthM || '—'}m
            </Text>
          ) : null}
          {installDate ? (
            <Text style={styles.summaryLine}>
              Instalación: {formatDate(installDate)}
            </Text>
          ) : null}
        </View>

        {/* --- Actions --- */}
        <Button
          label="Registrar Rollo"
          onPress={handleCreate}
          loading={loading}
          style={{ marginTop: 16 }}
        />
        <Button
          label="Cancelar"
          variant="ghost"
          onPress={() => router.back()}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 6, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 14,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  hint: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 8,
    lineHeight: 18,
  },
  chips: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  chip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },
  dateBadge: {
    backgroundColor: Colors.statusAvailable + '18',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.statusAvailable,
    marginTop: 4,
  },
  dateBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.statusAvailable,
  },
  summary: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryLine: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
