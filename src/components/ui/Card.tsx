import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  elevated?: boolean;
}

export function Card({
  children,
  className = "",
  interactive = false,
  elevated = false,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[var(--border)] ${
        elevated ? "bg-[var(--surface-elevated)]" : "bg-[var(--surface)]"
      } ${
        interactive
          ? "transition-colors duration-200 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
