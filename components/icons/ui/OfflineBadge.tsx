import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function OfflineBadge({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 2 2 L 22 22"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 6.5 6.5 Q 8.5 5 12 5 Q 15.5 5 19 6.5"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 9 9.5 Q 10.5 8.5 12 8.5 Q 13.5 8.5 15 9.5"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
      <Path
        path="M 12 13 L 12 13"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 2}
        strokeCap="round"
      />
    </Canvas>
  );
}
