import type { HTMLAttributes } from "react";
import { designTokens } from "@/config/tokens";

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "default" | "narrow" | "wide";
}

export function Container({
  children,
  className = "",
  size = "default",
  ...props
}: ContainerProps) {
  const maxWidthClass =
    size === "narrow"
      ? "max-w-4xl"
      : size === "wide"
        ? "max-w-[1400px]"
        : "max-w-[1280px]";

  return (
    <div
      className={`mx-auto w-full px-5 sm:px-8 lg:px-16 ${maxWidthClass} ${className}`}
      style={
        size === "default"
          ? { maxWidth: designTokens.layout.containerMaxWidth }
          : undefined
      }
      {...props}
    >
      {children}
    </div>
  );
}
