import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Circle } from '@shopify/react-native-skia';

// Double parallel line (road) with filled circle endpoints — marks MST edges
export function MSTEdgeIndicator({ size = 24, color = '#ECF0F1', strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Top road line */}
      <Path
        path="M 4 9 L 20 9"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* Bottom road line */}
      <Path
        path="M 4 15 L 20 15"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* Left endpoint circle */}
      <Circle cx={4} cy={12} r={2.5} color={color} style="fill" />
      {/* Right endpoint circle */}
      <Circle cx={20} cy={12} r={2.5} color={color} style="fill" />
    </Canvas>
  );
}
