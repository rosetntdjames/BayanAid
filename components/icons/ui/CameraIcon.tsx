import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

export function CameraIcon({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 4 8 L 8 8 L 10 5 L 14 5 L 16 8 L 20 8 L 20 20 L 4 20 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Circle cx={12} cy={14} r={4} color={color} style="stroke" strokeWidth={strokeWidth} />
    </Canvas>
  );
}
