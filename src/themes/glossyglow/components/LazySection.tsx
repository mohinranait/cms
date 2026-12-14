"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

interface LazySectionProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  minHeight?: string;
}

const LazySection = ({
  children,
  fallback = null,
  rootMargin = "300px 0px",
  minHeight = "300px",
}: LazySectionProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      {
        rootMargin,
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [rootMargin]);

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: isVisible ? undefined : minHeight,
      }}
    >
      {isVisible ? children : fallback}
    </div>
  );
};

export default LazySection;