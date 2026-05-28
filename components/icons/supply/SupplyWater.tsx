import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function SupplyWater({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 7 7 L 7 20 Q 7 22 9 22 L 15 22 Q 17 22 17 20 L 17 7 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 10 7 L 10 4 Q 10 3 12 3 Q 14 3 14 4 L 14 7"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 14 4 L 18 4 L 18 6"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
      <Path
        path="M 9 15 L 15 15"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
