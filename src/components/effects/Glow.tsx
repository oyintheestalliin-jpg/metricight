interface GlowProps {
  enabled?: boolean;
  className?: string;
}

export function Glow({ enabled = true, className = "" }: GlowProps) {
  if (!enabled) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-0 h-[360px] w-[680px] -translate-x-1/2 rounded-full bg-[var(--primary)]/10 blur-[120px] ${className}`}
    />
  );
}
