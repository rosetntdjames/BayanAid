import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function FloodLevelImpassable({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 2 6 Q 5 2 8 6 Q 11 10 14 6 Q 17 2 22 6 M 2 12 Q 5 8 8 12 Q 11 16 14 12 Q 17 8 22 12 M 2 18 Q 5 14 8 18 Q 11 22 14 18 Q 17 14 22 18"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
    </Canvas>
  );
}
