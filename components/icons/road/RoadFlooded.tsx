import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function RoadFlooded({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 17 L 4 21 M 20 17 L 20 21 M 2 10 Q 5 7 8 10 Q 11 13 14 10 Q 17 7 22 10 M 2 14 Q 5 11 8 14 Q 11 17 14 14 Q 17 11 22 14"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
    </Canvas>
  );
}
