import React from 'react';
import { View, ViewProps, StyleSheet, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';

interface CardProps extends ViewProps {
  onPress?: TouchableOpacityProps['onPress'];
  raised?: boolean;
}

export function Card({ style, children, onPress, raised = false, ...props }: CardProps) {
  const cardStyle = [
    styles.card,
    { backgroundColor: raised ? Colors.surfaceRaised : Colors.surface },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={cardStyle} {...props as any}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: Spacing.cardPadding,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
