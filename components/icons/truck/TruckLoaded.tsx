import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function TruckLoaded({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 3 6 L 15 6 L 15 17 L 3 17 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 15 9 L 19 9 L 21 12 L 21 17 L 15 17"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 7 17 A 2 2 0 1 0 7 21 A 2 2 0 1 0 7 17 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Path
        path="M 17 17 A 2 2 0 1 0 17 21 A 2 2 0 1 0 17 17 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      <Path
        path="M 6 9 L 12 9 M 6 12 L 12 12 M 6 15 L 12 15"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
