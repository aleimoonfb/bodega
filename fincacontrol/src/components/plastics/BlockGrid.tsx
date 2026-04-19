import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import type Nave from '@/db/models/Nave';
import { Colors } from '@/constants/colors';

const SCREEN_WIDTH = Dimensions.get('window').width;
const MAP_PADDING = 16;
const NAVE_GAP = 6;

interface BlockGridProps {
  naves: Nave[];
  activeNaveIds?: Set<string>;
  onNavePress: (nave: Nave) => void;
}

/**
 * BlockGrid — Minimapa visual del invernadero.
 *
 * En lugar de un grid genérico, este componente representa las naves
 * proporcionalmente a sus dimensiones reales (width × length).
 * Las naves se renderizan en filas, donde cada nave ocupa un ancho
 * proporcional a su medida real `width`, y el alto es proporcional
 * a `length`. Esto da una representación referencial de la
 * disposición física dentro del bloque.
 */
export function BlockGrid({ naves, activeNaveIds = new Set(), onNavePress }: BlockGridProps) {
  if (naves.length === 0) return null;

  // Calculate scale factor based on max dimensions
  const maxWidth = Math.max(...naves.map((n) => n.width || 7));
  const maxLength = Math.max(...naves.map((n) => n.length || 50));

  // Available width for the map
  const containerWidth = SCREEN_WIDTH - MAP_PADDING * 2;

  // We display naves in a single row inside a horizontal scroll,
  // with proportional widths. Each nave's width in px is proportional
  // to its real width(m). Height is proportional to length(m).
  const SCALE_W = containerWidth / (naves.length * maxWidth + (naves.length - 1) * NAVE_GAP);
  const scaleMultiplier = Math.max(SCALE_W, 0.8); // minimum readability

  // Max height for any nave (capped for screen)
  const MAX_H = 160;
  const heightScale = MAX_H / maxLength;

  return (
    <View style={styles.container}>
      {/* Block frame */}
      <View style={styles.blockFrame}>
        <View style={styles.frameHeader}>
          <View style={styles.frameDot} />
          <Text style={styles.frameLabel}>PLANTA DEL BLOQUE</Text>
          <View style={styles.frameDot} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.navesRow}
        >
          {naves.map((nave, i) => {
            const hasPlastic = activeNaveIds.has(nave.id);
            const naveW = Math.max((nave.width || maxWidth) * scaleMultiplier * naves.length, 64);
            const naveH = Math.max((nave.length || maxLength) * heightScale, 80);

            return (
              <TouchableOpacity
                key={nave.id}
                style={[
                  styles.nave,
                  {
                    width: naveW,
                    height: naveH,
                    backgroundColor: hasPlastic
                      ? Colors.statusAvailable + '18'
                      : Colors.surfaceVariant,
                    borderColor: hasPlastic
                      ? Colors.statusAvailable
                      : Colors.border,
                  },
                ]}
                onPress={() => onNavePress(nave)}
                activeOpacity={0.7}
              >
                {/* Nave number badge */}
                <View
                  style={[
                    styles.naveBadge,
                    {
                      backgroundColor: hasPlastic
                        ? Colors.statusAvailable
                        : Colors.textMuted,
                    },
                  ]}
                >
                  <Text style={styles.naveBadgeText}>{i + 1}</Text>
                </View>

                {/* Nave name */}
                <Text
                  style={[styles.naveName, hasPlastic && styles.naveNameActive]}
                  numberOfLines={1}
                >
                  {nave.name}
                </Text>

                {/* Dimensions */}
                <Text style={styles.naveDims}>
                  {nave.width}m × {nave.length}m
                </Text>

                {/* Status indicator */}
                {hasPlastic && (
                  <View style={styles.statusDot}>
                    <Text style={styles.statusText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Scale reference */}
        <View style={styles.scaleBar}>
          <View style={styles.scaleLine} />
          <Text style={styles.scaleText}>
            {naves.length} nave{naves.length !== 1 ? 's' : ''} · Toca para ver detalle
          </Text>
          <View style={styles.scaleLine} />
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.statusAvailable + '33', borderColor: Colors.statusAvailable }]} />
          <Text style={styles.legendText}>Con plástico</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.surfaceVariant, borderColor: Colors.border }]} />
          <Text style={styles.legendText}>Sin plástico</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: MAP_PADDING,
    paddingVertical: 8,
  },
  blockFrame: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  frameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  frameDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.textMuted,
  },
  frameLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
  navesRow: {
    flexDirection: 'row',
    gap: NAVE_GAP,
    paddingVertical: 4,
  },
  nave: {
    borderRadius: 10,
    borderWidth: 2,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  naveBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  naveBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  naveName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  naveNameActive: {
    color: Colors.statusAvailable,
  },
  naveDims: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  statusDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.statusAvailable,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },
  scaleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  scaleLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  scaleText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 10,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  legendText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});
