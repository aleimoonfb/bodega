import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'DEL'];

interface PinPadProps {
  value: string;
  maxLength?: number;
  onChangeValue: (v: string) => void;
}

export function PinPad({ value, maxLength = 6, onChangeValue }: PinPadProps) {
  function handleKey(key: string) {
    if (key === 'DEL') {
      onChangeValue(value.slice(0, -1));
    } else if (key === '') {
      return;
    } else if (value.length < maxLength) {
      onChangeValue(value + key);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.dots}>
        {Array.from({ length: maxLength }).map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i < value.length && styles.dotFilled]}
          />
        ))}
      </View>
      <View style={styles.grid}>
        {KEYS.map((key, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.key, key === '' && styles.keyEmpty]}
            onPress={() => handleKey(key)}
            disabled={key === ''}
            activeOpacity={0.6}
          >
            <Text style={[styles.keyText, key === 'DEL' && styles.keyDel]}>
              {key}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  dots: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 36,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.border,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  dotFilled: { backgroundColor: Colors.primary },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 280,
    gap: 12,
  },
  key: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  keyEmpty: { backgroundColor: 'transparent', borderColor: 'transparent' },
  keyText: {
    fontSize: 26,
    fontWeight: '600',
    color: Colors.text,
  },
  keyDel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
});
