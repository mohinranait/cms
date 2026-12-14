"use client";

import Link from "next/link";
import type { Settings } from "@glossyglow/types/settings.type";
import React, { useEffect, useState } from "react";
import { BiSupport } from "react-icons/bi";
import { motion } from "framer-motion";
import { MdLocalShipping } from "react-icons/md";

export default function TopBar({ settings }: { settings?: Settings | null }) {
  const [hideTopBar, setHideTopBar] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHideTopBar(window.scrollY >= 60);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <motion.div
      initial={false}
      animate={{
        height: hideTopBar ? 0 : "auto",
        opacity: hideTopBar ? 0 : 1,
        y: hideTopBar ? -20 : 0,
      }}
      transition={{
        duration: 0.35,
        ease: [0.4, 0, 0.2, 1],
      }}
      style={{
        backgroundColor: settings?.colors?.primary,
        color: settings?.colors?.primary_text,
      }}
      className="overflow-hidden"
    >
      <div className="py-1">
        <div className="container">
          <div className="flex  flex-wrap text-sm lg:text-base justify-between items-center">

            {/* Support */}
            <div className="flex items-center gap-1">
              <span>
                <BiSupport size={24} />
              </span>

              <p>Need Support ? Call Us</p>

              <Link
                href={`tel:${settings?.phone?.[0]}`}
                aria-label={`Call us at ${settings?.phone?.[0] || "support"}`}
                className="px-2 py-0.5 rounded-full text-xs bg-yellow-500"
              >
                {settings?.phone?.[0] || "--"}
              </Link>
            </div>

            {/* Offer */}
            <div className="hidden xl:block">
              <p>{settings?.offer_massage}</p>
            </div>

            {/* Order Tracking */}
            <div className="hidden md:block" >
              <Link
                href="/track-order"
                className="inline-flex gap-2 items-center"
              >
                <MdLocalShipping size={20} />
                Order Tracking
              </Link>
            </div>

          </div>
        </div>
      </div>
    </motion.div>
  );
}