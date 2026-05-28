import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function StepForward({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 6 4 L 16 12 L 6 20 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 18 4 L 18 20"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 1.5}
        strokeCap="round"
      />
    </Canvas>
  );
}
