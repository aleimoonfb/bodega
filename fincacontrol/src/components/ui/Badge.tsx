import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';
import type { ToolStatus, RollStatus } from '@/constants/enums';
import { TOOL_STATUS_LABELS, ROLL_STATUS_LABELS } from '@/constants/enums';

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: Colors.statusAvailable,
  IN_USE: Colors.statusInUse,
  MAINTENANCE: Colors.statusMaintenance,
  IN_STOCK: Colors.statusAvailable,
  INSTALLED: Colors.info,
  DEPLETED: Colors.textMuted,
  RUNNING: Colors.danger,
  STOPPED: Colors.textSecondary,
};

interface BadgeProps {
  status: ToolStatus | RollStatus | string;
  label?: string;
  style?: ViewStyle;
}

export function Badge({ status, label, style }: BadgeProps) {
  const color = STATUS_COLORS[status] ?? Colors.textMuted;
  const text =
    label ??
    TOOL_STATUS_LABELS[status as ToolStatus] ??
    ROLL_STATUS_LABELS[status as RollStatus] ??
    status;

  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }, style]}>
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1.5,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
