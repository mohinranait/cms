import type { StaticImageData } from "next/image";
import type { ComponentProps, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { twMerge } from "tailwind-merge";

interface SocialIconProps
  extends Omit<ComponentProps<typeof Link>, "href"> {
  href?: string | null;
  icon?: ReactNode;
  name?: string;
  linkClass?: string;
  iconClass?: string;
}

export default function SocialIcon({
  href,
  icon,
  name,
  linkClass,
  iconClass,
  ...props
}: SocialIconProps) {
  return (
    <Link
      target="_blank"
      rel="noopener noreferrer"
      aria-label={name || "Social media"}
      href={href || "/"}
      className={twMerge("inline", linkClass)}
      {...props}
    >
      <span className=" bg-white/30 text-white w-8 h-8 rounded-full flex items-center justify-center">
        {icon}
      </span>
    </Link>
  );
}
