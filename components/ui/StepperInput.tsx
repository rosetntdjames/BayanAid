import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MonoText } from './MonoText';
import { UIText } from './UIText';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';

interface StepperInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  dangerLevel?: boolean; // If true, value renders in danger color
}

export function StepperInput({
  label,
  value,
  onChange,
  min = 0,
  max = 9999,
  step = 1,
  dangerLevel = false,
}: StepperInputProps) {
  const handleDecrement = () => {
    if (value - step >= min) onChange(value - step);
  };

  const handleIncrement = () => {
    if (value + step <= max) onChange(value + step);
  };

  return (
    <View style={styles.container}>
      <UIText color={Colors.textSecondary} size={12} style={styles.label}>
        {label}
      </UIText>
      <View style={styles.controls}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleDecrement}
          style={styles.button}
          disabled={value <= min}
        >
          <UIText color={value <= min ? Colors.muted : Colors.textPrimary} size={24}>
            −
          </UIText>
        </TouchableOpacity>
        <View style={styles.valueContainer}>
          <MonoText
            size={24}
            color={dangerLevel && value > 0 ? Colors.danger : Colors.textPrimary}
          >
            {value.toString()}
          </MonoText>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleIncrement}
          style={styles.button}
          disabled={value >= max}
        >
          <UIText color={value >= max ? Colors.muted : Colors.textPrimary} size={24}>
            +
          </UIText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  label: {
    textAlign: 'center',
    paddingTop: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.xs,
  },
  button: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceRaised,
    borderRadius: 6,
  },
  valueContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
