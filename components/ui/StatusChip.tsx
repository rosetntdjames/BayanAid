import React from 'react';
import { View, StyleSheet } from 'react-native';
import { UIText } from './UIText';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';

interface StatusChipProps {
  label: string;
  icon: React.ReactNode;
  status?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

export function StatusChip({ label, icon, status = 'default' }: StatusChipProps) {
  const getColors = () => {
    switch (status) {
      case 'success':
        return { bg: Colors.safeZone, border: Colors.success, text: Colors.success };
      case 'warning':
        return { bg: 'rgba(232, 184, 75, 0.15)', border: Colors.accent, text: Colors.accent };
      case 'danger':
        return { bg: Colors.dangerZone, border: Colors.danger, text: Colors.danger };
      case 'info':
        return { bg: Colors.floodLight, border: Colors.info, text: Colors.info };
      default:
        return { bg: Colors.surfaceRaised, border: Colors.border, text: Colors.textSecondary };
    }
  };

  const colors = getColors();

  return (
    <View style={[styles.chip, { backgroundColor: colors.bg, borderColor: colors.border }]}>
      <View style={styles.iconContainer}>{icon}</View>
      <UIText size={12} color={colors.text} weight="medium">
        {label}
      </UIText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: Spacing.sm,
  },
  iconContainer: {
    marginRight: 6,
  },
});
