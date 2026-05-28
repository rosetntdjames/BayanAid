// constants/colors.ts — Single source of truth for all colors.
// Never use hardcoded hex values in components. Always import from here.

export const Colors = {
  // Backgrounds
  bg:            '#080D14', // near-black operations room background
  surface:       '#0F1923', // elevated panels, cards
  surfaceRaised: '#162030', // modals, bottom sheets
  border:        '#1C2E42', // separators

  // Semantic
  accent:  '#E8B84B', // amber — active state, warnings, Philippine sun reference
  success: '#2ECC71', // green — passable roads, safe status, confirmed
  danger:  '#E74C3C', // red — blocked, critical, casualties
  info:    '#3498DB', // blue — flood, water data
  muted:   '#4A6280', // inactive, secondary

  // Text
  textPrimary:   '#ECF0F1',
  textSecondary: '#8FA3B8',
  textMuted:     '#3D5268',

  // Map overlays (use with rgba — these are pre-set with alpha)
  floodLight:  'rgba(52,152,219,0.25)',
  floodDeep:   'rgba(52,152,219,0.55)',
  dangerZone:  'rgba(231,76,60,0.30)',
  safeZone:    'rgba(46,204,113,0.20)',

  // Algorithm outputs
  mstEdge:     '#2ECC71',
  activeRoute: '#E8B84B',
} as const;

export type ColorKey = keyof typeof Colors;
