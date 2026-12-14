"use client";
import type { Outlet } from "@glossyglow/types/outlet.type";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";
import { FaMapMarkedAlt, FaPhoneAlt } from "react-icons/fa";
import { FiClock } from "react-icons/fi";
import { IoLocationSharp } from "react-icons/io5";

interface OutletCardProps {
  outlet: Outlet;
}

const OutletCard = ({ outlet }: OutletCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6 }}
      className="group rounded-xl"
    >
      {/* Image */}
      <motion.div
        className="overflow-hidden rounded-xl"
        whileHover={{ scale: 1.01 }}
        transition={{
          duration: 0.3,
          ease: "easeOut",
        }}
      >
        {outlet?.image ? (
          <motion.div
            className="overflow-hidden rounded-xl"
            whileHover="hover"
          >
            <motion.div
              variants={{
                hover: {
                  scale: 1.06,
                },
              }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Image
                src={outlet?.image}
                alt={outlet?.image_alt || outlet?.title || "Outlet"}
                width={600}
                height={300}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 400px"
                className="aspect-[2/1] h-full w-full rounded-xl object-cover object-top"
              />
            </motion.div>
          </motion.div>
        ) : (
          <div className="flex aspect-[2/1] items-center justify-center rounded-xl bg-slate-200 text-slate-400">
            No Image
          </div>
        )}
      </motion.div>

      {/* Content */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.08,
              delayChildren: 0.15,
            },
          },
        }}
        className="space-y-2 pt-4"
      >
        {/* Title */}
        <motion.p
          variants={{
            hidden: {
              opacity: 0,
              y: 10,
            },
            visible: {
              opacity: 1,
              y: 0,
            },
          }}
          transition={{ duration: 0.4 }}
          className="pb-2 text-center text-lg font-semibold text-slate-800"
        >
          {outlet?.title}
        </motion.p>

        {/* Address */}
        <motion.div
          variants={{
            hidden: {
              opacity: 0,
              y: 8,
            },
            visible: {
              opacity: 1,
              y: 0,
            },
          }}
          transition={{ duration: 0.4 }}
          className="flex items-start justify-center gap-2 text-center text-base font-normal text-slate-600"
        >
          <IoLocationSharp
            size={16}
            className="mt-1 shrink-0"
          />

          <span>{outlet?.address}</span>
        </motion.div>

        {/* Phone */}
        <motion.div
          variants={{
            hidden: {
              opacity: 0,
              y: 8,
            },
            visible: {
              opacity: 1,
              y: 0,
            },
          }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-center gap-2 text-base font-normal text-slate-600"
        >
          <FaPhoneAlt size={15} className="shrink-0" />

          <Link
            href={`tel:${outlet?.phone}`}
            className="underline underline-offset-4 transition-colors hover:text-secondary"
          >
            {outlet?.phone}
          </Link>
        </motion.div>

        {/* Opening Time */}
        <motion.div
          variants={{
            hidden: {
              opacity: 0,
              y: 8,
            },
            visible: {
              opacity: 1,
              y: 0,
            },
          }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-center gap-2 text-base font-normal text-slate-600"
        >
          <FiClock size={16} className="shrink-0" />

          <span>
            Open: {outlet?.open_close_time}
          </span>
        </motion.div>

        {/* Map */}
        {outlet?.map_location_link && (
          <motion.div
            variants={{
              hidden: {
                opacity: 0,
                y: 8,
              },
              visible: {
                opacity: 1,
                y: 0,
              },
            }}
            transition={{ duration: 0.4 }}
            className="flex justify-center pt-1"
          >
            <Link
              href={outlet.map_location_link}
              target="_blank"
              rel="noopener noreferrer"
              className="group/map flex items-center gap-1 text-sm font-normal text-secondary"
            >
              <motion.span
                whileHover={{
                  rotate: [0, -10, 10, -10, 0],
                }}
                transition={{
                  duration: 0.4,
                }}
              >
                <FaMapMarkedAlt size={14} />
              </motion.span>

              <span className="relative">
                View on Map

                <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-secondary transition-all duration-300 group-hover/map:w-full" />
              </span>
            </Link>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default OutletCard;