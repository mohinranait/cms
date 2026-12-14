"use client";
import type { StaticImageData } from "next/image";
import * as React from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Video from "yet-another-react-lightbox/plugins/video";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/plugins/thumbnails.css";

interface ProductZoomYetAnotherProps {
  images: Array<{ image: string | StaticImageData; image_alt?: string | null; alt?: string | null }>;
  index: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  setIndex: (index: number) => void;
}

export default function ProductZoomYetAnother({
  images,
  index,
  open,
  setOpen,
  setIndex,
}: ProductZoomYetAnotherProps) {
  return (
    <>
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        slides={images.map((item) => ({
          src: typeof item.image === "string" ? item.image : item.image.src,
          alt: item.image_alt || "Product Image",
        }))}
        index={index}
        on={{ view: ({ index: currentIndex }) => setIndex(currentIndex) }}
        plugins={[Captions, Fullscreen, Slideshow, Thumbnails, Video, Zoom]}
      />
    </>
  );
}
