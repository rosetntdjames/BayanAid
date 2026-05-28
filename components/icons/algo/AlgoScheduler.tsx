import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function AlgoScheduler({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 5 L 20 5 L 20 20 L 4 20 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 8 3 L 8 7 M 16 3 L 16 7 M 4 10 L 20 10"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 8 14 L 12 14 M 8 17 L 16 17"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 1.5}
        strokeCap="round"
      />
    </Canvas>
  );
}
