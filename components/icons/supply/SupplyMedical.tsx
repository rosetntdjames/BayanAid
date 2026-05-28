import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function SupplyMedical({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 8 Q 4 6 6 6 L 18 6 Q 20 6 20 8 L 20 19 Q 20 21 18 21 L 6 21 Q 4 21 4 19 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 9 6 L 9 4 L 15 4 L 15 6"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 12 10 L 12 17 M 8.5 13.5 L 15.5 13.5"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 1.2}
        strokeCap="round"
      />
    </Canvas>
  );
}
