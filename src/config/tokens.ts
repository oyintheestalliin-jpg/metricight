/**
 * Centralized design tokens & template theme configuration.
 * Swap brand palette, typography, layout rhythm, and background effects here
 * without modifying component code.
 */
export const designTokens = {
  layout: {
    containerMaxWidth: "1280px",
    sectionSpacingY: "py-20 sm:py-28 lg:py-32",
    cardRadius: "rounded-xl",
    pillRadius: "rounded-full",
  },
  navbar: {
    transparent: true,
    sticky: true,
    blurOnScroll: true,
  },
  effects: {
    enableNoise: true,
    enableGrid: true,
    enableGlow: true,
    defaultGradientIntensity: "subtle" as "subtle" | "medium" | "none",
  },
  motion: {
    durationFast: 0.25,
    durationBase: 0.45,
    durationSlow: 0.65,
    staggerDelay: 0.07,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  charts: {
    palette: [
      "var(--chart-1)",
      "var(--chart-2)",
      "var(--chart-3)",
      "var(--chart-4)",
      "var(--chart-5)",
    ],
  },
} as const;
