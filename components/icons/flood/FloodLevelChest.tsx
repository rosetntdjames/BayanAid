import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function FloodLevelChest({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 2 10 Q 5 6 8 10 Q 11 14 14 10 Q 17 6 22 10 M 2 14 Q 5 10 8 14 Q 11 18 14 14 Q 17 10 22 14 M 4 21 L 20 21"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
    </Canvas>
  );
}
