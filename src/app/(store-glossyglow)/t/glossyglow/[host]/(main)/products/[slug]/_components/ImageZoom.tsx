"use client";
import type { MouseEvent } from "react";
import type { StaticImageData } from "next/image";
import Image from "next/image";
import React, { useRef, useEffect, useState } from "react";
import "./ImageZoom.css";

interface ZoomExampleProps {
  image: string | StaticImageData;
  zoomImage: string | StaticImageData;
  isSquareImage?: boolean;
  alt?: string;
}

const ZoomExample = ({ image, zoomImage, isSquareImage, alt }: ZoomExampleProps) => {
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [isCursorOverImage, setIsCursorOverImage] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const imageWidth = isSquareImage ? 700 : 550; // Example width
    const imageHeight = 700; // Example height

    const isXWithinBounds = mouseX > 0 && mouseX < imageWidth;
    const isYWithinBounds = mouseY > 0 && mouseY < imageHeight;

    if (isXWithinBounds && isYWithinBounds) {
      setCursorPosition({ x: mouseX, y: mouseY });
      setIsCursorOverImage(true);
    } else {
      setIsCursorOverImage(false);
    }
  };
  const imgRef = useRef<HTMLImageElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const inlineContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let Drift: { new (el: Element | null, opts: Record<string, unknown>): unknown };
    if (typeof window !== "undefined") {
      Drift = require("drift-zoom").default;
      new Drift(imgRef.current, {
        paneContainer: paneRef.current,
        inlineContainer: inlineContainerRef.current,
      });
    }
  }, []);
  return (
    <div
      className="!h-full"
      onMouseMove={handleMouseMove}
    >
      <Image
        className="demo-trigger zoom-image__img !h-[100%] !w-[100%] !object-contain"
        ref={imgRef}
        data-zoom={typeof zoomImage === "string" ? zoomImage : zoomImage.src}
        src={image}
        alt={alt || "Not Found"}
        width={700}
        height={700}
      />
      <div ref={inlineContainerRef} />
      <div ref={paneRef} />
      <div
        className={isCursorOverImage ? "zoom-square" : ""}
        style={{ left: cursorPosition.x, top: cursorPosition.y }}
      ></div>
    </div>
  );
};

export default ZoomExample;
