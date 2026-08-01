import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '@/constants';

interface StatusPillProps {
  status: 'clear' | 'moderate' | 'busy';
  customText?: string;
}

export function StatusPill({ status, customText }: StatusPillProps) {
  const config = {
    clear: { bg: COLORS.successGreen + '20', text: COLORS.successGreen, label: '< 20 min' },
    moderate: { bg: COLORS.warningAmber + '20', text: COLORS.warningAmber, label: '20–45 min' },
    busy: { bg: COLORS.emergencyRed + '20', text: COLORS.emergencyRed, label: '45+ min' },
  }[status];

  return (
    <View style={[styles.pill, { backgroundColor: config.bg }]}>
      <View style={[styles.dot, { backgroundColor: config.text }]} />
      <Text style={[styles.label, { color: config.text }]}>
        {customText || config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
