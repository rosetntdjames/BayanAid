import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

export function BarangayNode({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 12 3 C 7 3 4 7 4 11 C 4 16 12 21 12 21 C 12 21 20 16 20 11 C 20 7 17 3 12 3 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Circle cx={12} cy={10} r={2.5} color={color} style="stroke" strokeWidth={strokeWidth} />
    </Canvas>
  );
}
