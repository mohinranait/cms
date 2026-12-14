"use client";

import type { TouchEvent } from "react";
import type { ProductPhoto } from "@glossyglow/types/product.type";
import Image from "next/image";
import { useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import styles from "../landing.module.css";

interface ProductGalleryProps {
  images?: Array<Pick<ProductPhoto, "image"> & { thumbnail_image?: string | null }>;
  alt?: string | null;
  badge?: string | null;
}

export default function ProductGallery({ images = [], alt, badge }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);

  if (!images.length) return null;

  const go = (step: number) =>
    setActive((prev) => (prev + step + images.length) % images.length);

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(diff) > 40) go(diff > 0 ? -1 : 1);
    touchStart.current = null;
  };

  return (
    <div className="w-full">
      <div
        className="group relative aspect-square w-full overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_-30px_rgba(80,10,50,0.35)] ring-1 ring-black/5"
        onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        {images.map((item, index) => (
          <Image
            key={index}
            src={item.image}
            alt={alt || "product image"}
            fill
            priority={index === 0}
            sizes="(min-width: 992px) 560px, 100vw"
            className={`object-cover transition-all duration-700 ease-out ${
              index === active ? "scale-100 opacity-100" : "scale-105 opacity-0"
            }`}
          />
        ))}

        {badge && (
          <span
            className={`${styles.cta} absolute left-4 top-4 z-10 rounded-full px-4 py-1.5 text-sm font-semibold`}
          >
            {badge}
          </span>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => go(-1)}
              className={`${styles.glass} absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-xl text-[color:var(--lp-ink)] shadow-md transition hover:scale-105 md:opacity-0 md:group-hover:opacity-100`}
            >
              <HiChevronLeft />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => go(1)}
              className={`${styles.glass} absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-xl text-[color:var(--lp-ink)] shadow-md transition hover:scale-105 md:opacity-0 md:group-hover:opacity-100`}
            >
              <HiChevronRight />
            </button>
            <div
              className={`${styles.glass} absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-medium`}
            >
              {active + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div
          className={`${styles.noScrollbar} mt-4 flex gap-3 overflow-x-auto pb-1`}
        >
          {images.map((item, index) => (
            <button
              type="button"
              key={index}
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
              className={`relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-white transition ${
                index === active
                  ? "ring-2 ring-[color:var(--lp-primary)] ring-offset-2"
                  : "opacity-60 ring-1 ring-black/5 hover:opacity-100"
              }`}
            >
              <Image
                src={item.thumbnail_image || item.image}
                alt=""
                fill
                sizes="72px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
