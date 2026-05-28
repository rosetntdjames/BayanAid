import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function PausePlayback({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 8 5 L 8 19 M 16 5 L 16 19"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 1.5}
        strokeCap="round"
      />
    </Canvas>
  );
}
