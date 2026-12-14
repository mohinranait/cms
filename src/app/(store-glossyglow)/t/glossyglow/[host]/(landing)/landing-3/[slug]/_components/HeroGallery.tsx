"use client";

import type { ProductPhoto } from "@glossyglow/types/product.type";
import Image from "next/image";
import { useRef, useState } from "react";
import styles from "../landing.module.css";
import { toBn } from "./utils";

interface HeroGalleryProps {
  images?: Array<Pick<ProductPhoto, "image"> & { thumbnail_image?: string | null }>;
  alt?: string | null;
  badge?: string | null;
}

// Native scroll-snap carousel: swipe on touch, thumbnails/dots to jump
export default function HeroGallery({ images = [], alt, badge }: HeroGalleryProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  if (!images.length) return null;

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== active) setActive(index);
  };

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {images.length > 1 && (
        <div
          className={`${styles.noScrollbar} hidden gap-2 lg:flex lg:max-h-[34rem] lg:w-20 lg:flex-col lg:overflow-y-auto`}
        >
          {images.map((item, index) => (
            <button
              type="button"
              key={index}
              onClick={() => goTo(index)}
              aria-label={`ছবি ${index + 1}`}
              className={`${styles.focusRing} relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl bg-white transition ${
                index === active
                  ? "ring-2 ring-[color:var(--l3-primary)]"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={item.thumbnail_image || item.image} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="relative min-w-0 flex-1">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className={`${styles.noScrollbar} flex aspect-square snap-x snap-mandatory overflow-x-auto rounded-[1.75rem] bg-white`}
        >
          {images.map((item, index) => (
            <div key={index} className="relative h-full w-full shrink-0 snap-center">
              <Image
                src={item.image}
                alt={alt || "product image"}
                fill
                priority={index === 0}
                sizes="(min-width: 992px) 540px, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {badge && (
          <span className={`${styles.gradientCard} absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-sm font-bold shadow-lg`}>
            {badge}
          </span>
        )}

        {images.length > 6 ? (
          <span className="absolute bottom-4 right-4 rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-white backdrop-blur">
            {toBn(active + 1)} / {toBn(images.length)}
          </span>
        ) : (
          images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/25 px-2.5 py-2 backdrop-blur">
              {images.map((_, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => goTo(index)}
                  aria-label={`ছবি ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    index === active ? "w-5 bg-white" : "w-1.5 bg-white/55"
                  }`}
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
