import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function TruckEnRoute({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 6 6 L 18 6 L 18 17 L 6 17 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 18 9 L 22 9 L 24 12 L 24 17 L 18 17"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 10 17 A 2 2 0 1 0 10 21 A 2 2 0 1 0 10 17 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Path
        path="M 20 17 A 2 2 0 1 0 20 21 A 2 2 0 1 0 20 17 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Path
        path="M 0 10 L 3 10 M 1 14 L 4 14"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
