import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

export function UserCoordinator({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Circle cx={12} cy={8} r={4} color={color} style="stroke" strokeWidth={strokeWidth} />
      <Path
        path="M 4 20 C 4 15 8 13 12 13 C 16 13 20 15 20 20"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Circle cx={17} cy={7} r={2} color={color} />
    </Canvas>
  );
}
