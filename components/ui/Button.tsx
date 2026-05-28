import React from 'react';
import { TouchableOpacity, TouchableOpacityProps, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from './UIText';

interface ButtonProps extends TouchableOpacityProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: React.ReactNode;
  loading?: boolean;
}

export function Button({
  label,
  variant = 'primary',
  icon,
  loading = false,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const getBackgroundColor = () => {
    if (disabled) return Colors.muted;
    if (variant === 'primary') return Colors.accent;
    if (variant === 'danger') return Colors.danger;
    return Colors.surfaceRaised;
  };

  const getTextColor = () => {
    if (disabled) return Colors.textMuted;
    if (variant === 'primary') return Colors.bg;
    return Colors.textPrimary;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      style={[
        styles.button,
        { backgroundColor: getBackgroundColor() },
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <>
          {icon}
          <UIText weight="bold" color={getTextColor()} size={16} style={icon ? styles.textWithIcon : undefined}>
            {label}
          </UIText>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: Spacing.touchTarget,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  textWithIcon: {
    marginLeft: Spacing.sm,
  },
});
