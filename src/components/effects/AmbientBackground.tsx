import { designTokens } from "@/config/tokens";
import { Glow } from "./Glow";
import { GradientBackground } from "./GradientBackground";
import { GridBackground } from "./GridBackground";
import { NoiseOverlay } from "./NoiseOverlay";

interface AmbientBackgroundProps {
  showGrid?: boolean;
  showNoise?: boolean;
  showGlow?: boolean;
  gradientIntensity?: "subtle" | "medium" | "none";
}

export function AmbientBackground({
  showGrid = designTokens.effects.enableGrid,
  showNoise = designTokens.effects.enableNoise,
  showGlow = designTokens.effects.enableGlow,
  gradientIntensity = designTokens.effects.defaultGradientIntensity,
}: AmbientBackgroundProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <GradientBackground intensity={gradientIntensity} position="top" accent="primary" />
      <GridBackground enabled={showGrid} />
      <Glow enabled={showGlow} />
      <NoiseOverlay enabled={showNoise} />
    </div>
  );
}
