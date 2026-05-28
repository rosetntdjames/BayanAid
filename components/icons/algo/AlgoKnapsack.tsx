import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Rect } from '@shopify/react-native-skia';

export function AlgoKnapsack({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 6 L 20 6 L 20 20 L 4 20 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 8 6 L 8 4 A 4 4 0 0 1 16 4 L 16 6"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Rect x={6} y={12} width={5} height={6} color={color} />
      <Rect x={13} y={9} width={5} height={9} color={color} />
    </Canvas>
  );
}
