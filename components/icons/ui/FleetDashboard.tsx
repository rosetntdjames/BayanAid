import React from 'react';
import { IconProps } from '@/types';
import { Canvas, Path, Rect } from '@shopify/react-native-skia';

// Top-down view of three truck rectangles in staggered formation — fleet overview
export function FleetDashboard({ size = 24, color = '#ECF0F1', strokeWidth = 1.5 }: IconProps) {
  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Top truck */}
      <Path
        path="M 3 3 L 12 3 L 12 8 L 3 8 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* Middle truck — offset */}
      <Path
        path="M 6 10 L 18 10 L 18 15 L 6 15 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {/* Bottom truck — offset further */}
      <Path
        path="M 10 17 L 21 17 L 21 22 L 10 22 Z"
        color={color}
        style="stroke"
        strokeWidth={strokeWidth}
      />
    </Canvas>
  );
}
