import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path } from '@shopify/react-native-skia';

// Elongated directional arrow with a slightly curved shaft — for road overlay routing
export function RouteArrow({ size = 24, color = '#ECF0F1', strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Curved arrow shaft */}
      <Path
        path="M 3 12 Q 12 9 19 12"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* Arrowhead */}
      <Path
        path="M 15 8 L 21 12 L 15 16"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
    </Canvas>
  );
}
