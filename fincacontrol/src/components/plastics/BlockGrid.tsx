import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, G } from 'react-native-svg';
import type Nave from '@/db/models/Nave';
import { Colors } from '@/constants/colors';

const CELL_W = 90;
const CELL_H = 70;
const COLS = 4;
const PADDING = 8;

interface BlockGridProps {
  naves: Nave[];
  activeNaveIds?: Set<string>;
  onNavePress: (nave: Nave) => void;
}

export function BlockGrid({ naves, activeNaveIds = new Set(), onNavePress }: BlockGridProps) {
  const rows = Math.ceil(naves.length / COLS);
  const svgWidth = COLS * (CELL_W + PADDING) + PADDING;
  const svgHeight = rows * (CELL_H + PADDING) + PADDING;

  return (
    <ScrollView horizontal contentContainerStyle={styles.scroll}>
      <Svg width={svgWidth} height={svgHeight}>
        {naves.map((nave, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const x = PADDING + col * (CELL_W + PADDING);
          const y = PADDING + row * (CELL_H + PADDING);
          const hasPlastic = activeNaveIds.has(nave.id);

          return (
            <G
              key={nave.id}
              onPress={() => onNavePress(nave)}
            >
              <Rect
                x={x}
                y={y}
                width={CELL_W}
                height={CELL_H}
                rx={8}
                fill={hasPlastic ? Colors.statusAvailable + '33' : Colors.surfaceVariant}
                stroke={hasPlastic ? Colors.statusAvailable : Colors.border}
                strokeWidth={2}
              />
              <SvgText
                x={x + CELL_W / 2}
                y={y + CELL_H / 2 - 8}
                fill={Colors.text}
                fontSize={13}
                fontWeight="700"
                textAnchor="middle"
              >
                {nave.name}
              </SvgText>
              <SvgText
                x={x + CELL_W / 2}
                y={y + CELL_H / 2 + 10}
                fill={Colors.textMuted}
                fontSize={10}
                textAnchor="middle"
              >
                {nave.width}m × {nave.length}m
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 8 },
});
