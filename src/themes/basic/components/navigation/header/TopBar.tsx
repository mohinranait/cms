"use client";
import { useStoreConfig, useThemeSetting } from "@/themes/shared/store-config-client";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { MdLocalShipping } from "react-icons/md";
import type { SiteSettings } from "@basic/types";
import { FaMapMarkerAlt } from "react-icons/fa";

/** Marquee speed in pixels per second */
const MARQUEE_SPEED = 50;

export default function TopBar({ settings }: { settings: SiteSettings }) {
  const [isTopBarHidden, setIsTopBarHidden] = useState(false);
  // Scroll width of one copy of the message, in px; 0 = it fits, no marquee
  const [marqueeWidth, setMarqueeWidth] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        // Adjust the value based on when you want to hide the top bar
        setIsTopBarHidden(true);
      } else {
        setIsTopBarHidden(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Run the marquee only when the message is wider than the space it has
  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;

    const measure = () => {
      const textWidth = text.offsetWidth;
      // Ignore the marquee gap, so a message that fits stops scrolling
      const gap = parseFloat(getComputedStyle(text).paddingRight) || 0;
      setMarqueeWidth(textWidth - gap > box.clientWidth ? textWidth : 0);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(text);
    return () => observer.disconnect();
  }, [settings?.offer_massage]);

  const isMarquee = marqueeWidth > 0;
    const customOutletsLink = useThemeSetting("outletsLink", "");
    const headerButtons = useThemeSetting("headerButtons", false);
    const outletsLink = customOutletsLink || "/outlets";

  return (
    <div
      className={`${
        isTopBarHidden ? "hidden" : "block"
      } py-1.5  text-center bg-[#2B2D42] w-full`}
      style={{
        background: settings?.colors?.tertiary,
      }}
    >
      <div className="container flex justify-between items-center gap-4">
        <div
          ref={boxRef}
          className="hidden sm:block flex-1 min-w-0 overflow-hidden text-left"
        >
          <h3
            className={`inline-flex whitespace-nowrap text-white text-sm font-normal tracking-widest ${
              isMarquee
                ? "animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none"
                : ""
            }`}
            style={{
              color: settings?.colors?.tertiary_text,
              animationDuration: isMarquee
                ? `${marqueeWidth / MARQUEE_SPEED}s`
                : undefined,
            }}
          >
            {/* pr-16 is the gap between the end of the message and its next copy */}
            <span ref={textRef} className={isMarquee ? "pr-16" : ""}>
              {settings?.offer_massage}
            </span>
            {isMarquee && (
              <span className="pr-16" aria-hidden="true">
                {settings?.offer_massage}
              </span>
            )}
          </h3>
        </div>

        <div className="shrink-0 gap-2 ml-auto">

          {
            headerButtons && 
            <Link
              href={outletsLink}
              className="inline-flex mr-4 gap-2 items-center whitespace-nowrap"
              style={{ color: settings?.colors?.tertiary_text }}
            >
              <FaMapMarkerAlt size={18} />

              Outlets
            </Link>
          }

          <Link
            href="/track-order"
            className="inline-flex  gap-2 items-center whitespace-nowrap"
            style={{ color: settings?.colors?.tertiary_text }}
          >
            <MdLocalShipping size={18} />
            Order Tracking
          </Link>
        </div>
      </div>
    </div>
  );
}
