import Image from "next/image";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "dark";
  preload?: boolean;
  className?: string;
}

const sizeClasses: Record<NonNullable<LogoProps["size"]>, string> = {
  sm: "h-6 w-auto",
  md: "h-9 w-auto",
  lg: "h-11 w-auto",
};

/** Brand logo lockup rendered from `/image/Invitelyy_logo.webp`. */
export default function Logo({
  size = "md",
  variant = "default",
  preload = false,
  className = "",
}: LogoProps) {
  const image = (
    <Image
      src="/image/Invitelyy_logo.webp"
      alt="Invitelyy"
      width={1132}
      height={304}
      preload={preload}
      className={`${sizeClasses[size]} select-none object-contain ${variant === "default" ? className : ""}`}
    />
  );

  if (variant === "dark") {
    return (
      <span
        className={`inline-flex items-center rounded-xl bg-paper px-3.5 py-2 shadow-sm ${className}`}
      >
        {image}
      </span>
    );
  }

  return image;
}
