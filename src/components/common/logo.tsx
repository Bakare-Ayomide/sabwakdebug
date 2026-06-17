import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  variant?: "full" | "green" | "purple";
  width?: number;
  height?: number;
}

export const Logo: React.FC<LogoProps> = ({
  className,
  variant = "full",
  width,
  height,
}) => {
  const logoSrc = {
    full: "/logo_1.png",
    green: "/logo_2.png",
    purple: "/logo_3.png",
  }[variant];

  // Default dimensions if none provided
  const dWidth = width || (variant === "full" ? 100 : 32);
  const dHeight = height || (variant === "full" ? 30 : 32);

  return (
    <div className={cn("relative flex items-center", className)}>
      <Image
        src={logoSrc}
        alt="SabiWaka Logo"
        width={dWidth}
        height={dHeight}
        className="object-contain"
        priority
      />
    </div>
  );
};
