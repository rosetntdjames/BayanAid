import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

// Shield shape (flat-bottom arch) with a 4-point star inside — marks the ops center
export function CoordinatorPin({ size = 24, color = '#ECF0F1', strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Shield outline: flat-bottom arch */}
      <Path
        path="M 12 2 L 20 5 L 20 13 C 20 17.5 12 22 12 22 C 12 22 4 17.5 4 13 L 4 5 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* 4-point star centered inside */}
      <Path
        path="M 12 6.5 L 13 10 L 16.5 11 L 13 12 L 12 15.5 L 11 12 L 7.5 11 L 11 10 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 0.8}
      />
    </Canvas>
  );
}
