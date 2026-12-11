interface GridBackgroundProps {
  enabled?: boolean;
  className?: string;
}

export function GridBackground({ enabled = true, className = "" }: GridBackgroundProps) {
  if (!enabled) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        maskImage:
          "radial-gradient(ellipse 80% 70% at 50% 25%, black 30%, transparent 100%)",
      }}
    />
  );
}
