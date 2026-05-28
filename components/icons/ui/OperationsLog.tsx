import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

export function OperationsLog({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 6 4 L 6 20"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Circle cx={6} cy={8} r={2} color={color} />
      <Circle cx={6} cy={16} r={2} color={color} />
      <Path
        path="M 12 8 L 20 8 M 12 16 L 20 16"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
