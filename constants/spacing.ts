// constants/spacing.ts — All spacing values based on 4px base unit.
// Minimum touch target is 48×48dp — non-negotiable for field use.

export const Spacing = {
  unit:        4,
  xs:          4,
  sm:          8,
  md:          16,
  lg:          24,
  xl:          32,
  xxl:         48,
  touchTarget: 48, // MINIMUM — non-negotiable for field use with wet/gloved hands
  cardPadding: 16,
  sectionGap:  24,
  sheetHandle: 44,
} as const;
