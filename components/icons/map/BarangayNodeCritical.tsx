import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

// Hexagon with a dashed outer ring — indicates active critical status
export function BarangayNodeCritical({ size = 24, color = '#ECF0F1', strokeWidth = 1.5 }: IconProps) {
  const s = size / 24;
  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Dashed outer ring */}
      <Path
        path="M 12 1 L 20.5 6 L 20.5 18 L 12 23 L 3.5 18 L 3.5 6 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth * 0.8}
        opacity={0.5}
      />
      {/* Inner hexagon */}
      <Path
        path="M 12 4 L 18 7.5 L 18 14.5 L 12 18 L 6 14.5 L 6 7.5 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* Center dot */}
      <Circle cx={12} cy={11} r={2} color={color} style="stroke" strokeWidth={strokeWidth} />
    </Canvas>
  );
}
