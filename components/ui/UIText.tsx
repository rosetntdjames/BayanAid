import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { Typography } from '@/constants/typography';
import { Colors } from '@/constants/colors';

interface UITextProps extends TextProps {
  weight?: 'regular' | 'medium' | 'bold';
  color?: string;
  size?: number;
}

export function UIText({
  weight = 'regular',
  color = Colors.textPrimary,
  size = 14,
  style,
  ...props
}: UITextProps) {
  const fontFamily =
    weight === 'bold'
      ? Typography.uiBold
      : weight === 'medium'
        ? Typography.uiMedium
        : Typography.ui;

  return (
    <Text
      style={[{ fontFamily, color, fontSize: size }, style]}
      {...props}
    />
  );
}
