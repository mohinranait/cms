"use client";

import type { MouseEvent } from "react";
import type { ProductPhoto } from "@glossyglow/types/product.type";
import Image from "next/image";
import { useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import styles from "../landing.module.css";

interface GalleryProps {
  images?: Array<Pick<ProductPhoto, "image"> & { thumbnail_image?: string | null }>;
  alt?: string | null;
  badge?: string | null;
}

// Product gallery: thumbnails on the side, arrows, and hover zoom on desktop
export default function Gallery({ images = [], alt, badge }: GalleryProps) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  if (!images.length) return null;

  const go = (step: number) => setActive((prev) => (prev + step + images.length) % images.length);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <div
          className={`${styles.noScrollbar} flex gap-2 overflow-x-auto md:max-h-[560px] md:w-[72px] md:shrink-0 md:flex-col md:overflow-y-auto`}
        >
          {images.map((item, index) => (
            <button
              type="button"
              key={index}
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              aria-label={`ছবি ${index + 1}`}
              className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-[color:var(--l4-subtle)] transition md:w-full ${
                index === active ? "border-[color:var(--l4-ink)]" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={item.thumbnail_image || item.image} alt="" fill sizes="72px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div
        className="group relative aspect-square min-w-0 flex-1 cursor-zoom-in overflow-hidden rounded-2xl bg-[color:var(--l4-subtle)]"
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
      >
        <Image
          key={active}
          src={images[active].image}
          alt={alt || "product image"}
          fill
          priority={active === 0}
          sizes="(min-width: 992px) 520px, 100vw"
          className="object-cover transition-transform duration-200"
          style={
            zoom
              ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
              : undefined
          }
        />

        {badge && (
          <span className={`${styles.btn} absolute left-4 top-4 rounded-md px-2.5 py-1 text-xs font-bold`}>
            {badge}
          </span>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="আগের ছবি"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition md:opacity-0 md:group-hover:opacity-100"
            >
              <HiChevronLeft />
            </button>
            <button
              type="button"
              aria-label="পরের ছবি"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition md:opacity-0 md:group-hover:opacity-100"
            >
              <HiChevronRight />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
