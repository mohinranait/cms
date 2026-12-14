"use client";
import { useLocale } from "next-intl";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface ActiveLinkProps {
  href: string;
  children: ReactNode;
}

const ActiveLink = ({ href, children }: ActiveLinkProps) => {
  const locale = useLocale();
  const pathname = usePathname();
  const isActive = pathname === href || pathname.split(locale)[1] === href;

  return (
    <Link href={href} className={isActive ? "active" : ""}>
      {children}
    </Link>
  );
};

export default ActiveLink;
