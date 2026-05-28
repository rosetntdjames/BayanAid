import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function SupplyRescue({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 12 21 A 9 9 0 1 0 12 3 A 9 9 0 1 0 12 21 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Path
        path="M 12 18 A 6 6 0 1 0 12 6 A 6 6 0 1 0 12 18 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Path
        path="M 12 3 L 12 6 M 12 18 L 12 21 M 3 12 L 6 12 M 18 12 L 21 12 M 5.5 5.5 L 7.5 7.5 M 16.5 16.5 L 18.5 18.5 M 5.5 18.5 L 7.5 16.5 M 16.5 5.5 L 18.5 7.5"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
