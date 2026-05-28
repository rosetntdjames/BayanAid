// constants/typography.ts — Font family token system.
// Rule: Space Grotesk for human-written text. JetBrains Mono for system/computed values.

export const Typography = {
  // Space Grotesk — UI text: labels, headings, buttons, descriptions, explanations
  ui:       'SpaceGrotesk_400Regular',
  uiMedium: 'SpaceGrotesk_500Medium',
  uiBold:   'SpaceGrotesk_700Bold',

  // JetBrains Mono — Data: casualty counts, coordinates, quantities, timestamps, percentages
  mono:     'JetBrainsMono_400Regular',
  monoBold: 'JetBrainsMono_700Bold',
} as const;
