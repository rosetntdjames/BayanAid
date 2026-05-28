import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

export function ReportSubmit({ size = 24, color, strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path="M 3 12 L 21 3 L 12 21 L 10 14 L 3 12 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeJoin="round"
      />
      <Path
        path="M 10 14 L 21 3"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
      />
    </Canvas>
  );
}
