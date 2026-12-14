"use client";

import type { ReactNode, TouchEvent } from "react";
import type { ProductPhoto } from "@glossyglow/types/product.type";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "../landing.module.css";
import { SHOW_PHOTO_EVENT, toBn } from "./utils";

const AUTOPLAY_MS = 3500;
const SWIPE_PX = 40;

interface HeroGalleryProps {
  images?: Array<Pick<ProductPhoto, "image"> & { thumbnail_image?: string | null }>;
  alt?: string | null;
  stockLabel?: string | null;
  offLabel?: string | null;
  rating?: ReactNode;
  caption?: string;
}

// Product slider: autoplay, swipe, arrows, dots, thumbnails and a full-screen lightbox.
// The active index drives a CSS transform, so autoplay and clicks can't race each other.
export default function HeroGallery({
  images = [],
  alt,
  stockLabel,
  offLabel,
  rating,
  caption,
}: HeroGalleryProps) {
  const count = images.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const thumbsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const goTo = useCallback((index: number) => setActive(((index % count) + count) % count), [count]);

  // Autoplay, paused while the user is interacting or the lightbox is open
  useEffect(() => {
    if (count < 2 || paused || lightbox !== null) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((prev) => (prev + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [count, paused, lightbox, active]);

  // Jump to a photo when a variant is picked (matched by image or thumbnail URL)
  useEffect(() => {
    const onShow = (e: Event) => {
      const detail = (e as CustomEvent<string | null | undefined>).detail;
      const index = images.findIndex((item) => item.image === detail || item.thumbnail_image === detail);
      if (index >= 0) setActive(index);
    };
    window.addEventListener(SHOW_PHOTO_EVENT, onShow);
    return () => window.removeEventListener(SHOW_PHOTO_EVENT, onShow);
  }, [images]);

  // Keep the active thumbnail in view without scrolling the page
  useEffect(() => {
    const row = thumbsRef.current;
    const el = row?.children[active] as HTMLElement | undefined;
    if (row && el) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, [active]);

  // Lightbox keyboard + body scroll lock
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? null : (i + 1) % count));
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? null : (i - 1 + count) % count));
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, count]);

  if (!count) return null;

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    moved.current = false;
    setPaused(true);
  };
  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!touch.current) return;
    const dx = e.touches[0].clientX - touch.current.x;
    const dy = e.touches[0].clientY - touch.current.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      moved.current = Math.abs(dx) > 5;
      setDrag(dx);
    }
  };
  const onTouchEnd = () => {
    if (Math.abs(drag) > SWIPE_PX) goTo(active + (drag < 0 ? 1 : -1));
    setDrag(0);
    touch.current = null;
    setPaused(false);
  };

  return (
    <div>
      <div
        className={styles.heroImg}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className={`${styles.slides} ${drag ? styles.dragging : ""}`}
          style={{ transform: `translateX(calc(${-active * 100}% + ${drag}px))` }}
        >
          {images.map((item, index) => (
            <button
              type="button"
              key={index}
              className={styles.slide}
              tabIndex={index === active ? 0 : -1}
              aria-hidden={index !== active}
              onClick={() => !moved.current && setLightbox(index)}
              aria-label={`ছবি ${toBn(index + 1)} বড় করে দেখুন`}
            >
              <Image
                src={item.image}
                alt={alt || "product image"}
                fill
                priority={index === 0}
                sizes="(min-width: 992px) 560px, 480px"
                className="object-cover"
                draggable={false}
              />
            </button>
          ))}
        </div>

        <div className={styles.shade} />
        {offLabel && <span className={styles.off}>{offLabel}</span>}
        {stockLabel && <span className={styles.stock}>{stockLabel}</span>}
        <div className={styles.rate}>
          {rating && <div>{rating}</div>}
          {caption && <div className={styles.t}>{caption}</div>}
        </div>

        {count > 1 && (
          <>
            <button type="button" className={`${styles.slBtn} ${styles.prev}`} aria-label="আগের ছবি" onClick={() => goTo(active - 1)}>
              ‹
            </button>
            <button type="button" className={`${styles.slBtn} ${styles.next}`} aria-label="পরের ছবি" onClick={() => goTo(active + 1)}>
              ›
            </button>
            {count <= 6 ? (
              <div className={styles.dots}>
                {images.map((_, index) => (
                  <button
                    type="button"
                    key={index}
                    aria-label={`স্লাইড ${toBn(index + 1)}`}
                    className={index === active ? styles.on : ""}
                    onClick={() => goTo(index)}
                  />
                ))}
              </div>
            ) : (
              <span className={styles.counter}>
                {toBn(active + 1)} / {toBn(count)}
              </span>
            )}
          </>
        )}
      </div>

      {count > 1 && (
        <div ref={thumbsRef} className={styles.thumbs}>
          {images.map((item, index) => (
            <button
              type="button"
              key={index}
              aria-label={`ছবি ${toBn(index + 1)}`}
              aria-current={index === active}
              className={`${styles.thumb} ${index === active ? styles.on : ""}`}
              onClick={() => goTo(index)}
            >
              <Image src={item.thumbnail_image || item.image} alt="" fill sizes="76px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {mounted && lightbox !== null && createPortal(
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label="ছবি" onClick={() => setLightbox(null)}>
          <div className={styles.lbImg} onClick={(e) => e.stopPropagation()}>
            <Image src={images[lightbox].image} alt={alt || ""} fill sizes="92vw" className="object-contain" />
          </div>
          <button type="button" className={styles.lbClose} aria-label="বন্ধ করুন" onClick={() => setLightbox(null)}>
            ×
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                className={styles.lbNav}
                style={{ left: 14 }}
                aria-label="আগের ছবি"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((i) => (i === null ? null : (i - 1 + count) % count));
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className={styles.lbNav}
                style={{ right: 14 }}
                aria-label="পরের ছবি"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((i) => (i === null ? null : (i + 1) % count));
                }}
              >
                ›
              </button>
              <span className={styles.lbCount}>
                {toBn(lightbox + 1)} / {toBn(count)}
              </span>
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
