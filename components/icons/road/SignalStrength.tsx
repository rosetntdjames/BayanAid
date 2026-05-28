import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function SignalStrength({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 12 12 Q 13.5 10 15 10 Q 17 10 17 12 Q 17 14 15 15 Q 13 16 12 14 Q 11 12 12 12 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 7 18 Q 5 14 8 10 Q 11 6 15 8"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 4 21 Q 1 14 6 8 Q 11 2 18 5"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
