interface GradientBackgroundProps {
  intensity?: "subtle" | "medium" | "none";
  position?: "top" | "center" | "bottom";
  accent?: "primary" | "neutral";
  className?: string;
}

export function GradientBackground({
  intensity = "subtle",
  position = "top",
  accent = "primary",
  className = "",
}: GradientBackgroundProps) {
  if (intensity === "none") return null;

  const opacity = intensity === "medium" ? "0.14" : "0.08";
  const color =
    accent === "primary" ? `rgba(16, 185, 129, ${opacity})` : `rgba(148, 163, 184, ${opacity})`;
  const pos =
    position === "top"
      ? "50% 0%"
      : position === "bottom"
        ? "50% 100%"
        : "50% 50%";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(ellipse 80% 50% at ${pos}, ${color}, transparent 72%)`,
      }}
    />
  );
}
