import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function SupplyFood({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 7 8 Q 7 4 12 4 Q 17 4 17 8 L 17 19 Q 17 21 12 21 Q 7 21 7 19 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 9 4 Q 12 2 15 4"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 9 10 L 15 10 M 9 13 L 15 13 M 9 16 L 15 16"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 0.7}
        strokeCap="round"
      />
    </Canvas>
  );
}
