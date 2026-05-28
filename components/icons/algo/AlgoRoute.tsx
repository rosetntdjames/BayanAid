import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

export function AlgoRoute({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 6 18 L 18 6"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 18 12 L 18 6 L 12 6"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
      <Circle cx={6} cy={18} r={2.5} color={color} />
      <Circle cx={18} cy={6} r={1.5} color={color} />
    </Canvas>
  );
}
