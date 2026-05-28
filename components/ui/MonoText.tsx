import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { Typography } from '@/constants/typography';
import { Colors } from '@/constants/colors';

interface MonoTextProps extends TextProps {
  bold?: boolean;
  color?: string;
  size?: number;
}

export function MonoText({
  bold = false,
  color = Colors.textPrimary,
  size = 14,
  style,
  ...props
}: MonoTextProps) {
  return (
    <Text
      style={[
        styles.mono,
        {
          fontFamily: bold ? Typography.monoBold : Typography.mono,
          color,
          fontSize: size,
        },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  mono: {
    fontVariant: ['tabular-nums'],
  },
});
