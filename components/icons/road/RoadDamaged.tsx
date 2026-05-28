import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function RoadDamaged({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 3 L 4 10 M 4 14 L 4 21 M 20 3 L 20 10 M 20 14 L 20 21 M 4 10 L 8 12 L 4 14 M 20 10 L 16 12 L 20 14"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
    </Canvas>
  );
}
