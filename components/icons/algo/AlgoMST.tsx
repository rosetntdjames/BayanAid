import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

export function AlgoMST({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 12 L 12 4 L 20 12 M 12 4 L 12 20 M 12 20 L 7 17 M 12 20 L 17 17"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
      />
      <Circle cx={4} cy={12} r={2} color={color} />
      <Circle cx={12} cy={4} r={2} color={color} />
      <Circle cx={20} cy={12} r={2} color={color} />
      <Circle cx={12} cy={20} r={2} color={color} />
      <Circle cx={7} cy={17} r={2} color={color} />
      <Circle cx={17} cy={17} r={2} color={color} />
    </Canvas>
  );
}
