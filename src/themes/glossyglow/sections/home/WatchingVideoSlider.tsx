// "use client";

// import Image from "next/image";
// import React, { useState } from "react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Pagination, Autoplay, FreeMode } from "swiper/modules";
// import { siteConfig } from "@glossyglow/config/site";
// import noImage from "@public/assets/images/no-image.png";
// import VideoModal from "@glossyglow/components/modals/VideoModal";
// import Link from "next/link";
// //** Swiper Slider
// import "swiper/css";
// import "swiper/css/pagination";
// import "swiper/css/navigation";
// import "swiper/css/autoplay";
// import "swiper/css/effect-fade";

// const WatchingVideoSlider = ({ products }) => {
//   const [videoModalOpen, setVideoModalOpen] = useState(false);
//   const [selectedVideo, setSelectedVideo] = useState("");

//   const handleVideoOpen = (url) => {
//     setSelectedVideo(url);
//     setVideoModalOpen(true);
//   };

//   return (
//     <>
//       <div className="">
//         {products?.length > 0 ? (
//           <Swiper
//             modules={[Pagination, Autoplay, FreeMode]}
//             loop={true}
//             freeMode={true}
//             slidesPerView={2}
//             spaceBetween={16}
//             autoplay={{
//               delay: 3500,
//             }}
//             speed={900}
//             breakpoints={{
//               768: { slidesPerView: 3 },
//               992: { slidesPerView: 4 },
//               1100: { slidesPerView: 5 },
//               1280: { slidesPerView: 6 },
//             }}
//             className="video-slider-image"
//           >
//             {products?.map((product, i) => (
//               <SwiperSlide key={i}>
//                 <VideoCard product={product} onVideoOpen={handleVideoOpen} />
//               </SwiperSlide>
//             ))}
//           </Swiper>
//         ) : (
//          <div>Loading...</div>
//         )}
//       </div>

//       {/* Modal must stay OUTSIDE Swiper */}
//       <VideoModal
//         showModal={videoModalOpen}
//         setShowModal={() => setVideoModalOpen(false)}
//         url={selectedVideo}
//       />
//     </>
//   );
// };

// const VideoCard = ({ product, onVideoOpen }) => {
//   function getEmbedLink(url, withSound = false) {
//     try {
//       let videoId = "";

//       if (!url) return "";

//       if (url.includes("youtu.be/")) {
//         videoId = url.split("/").pop()?.split("?")[0] || "";
//       } else if (url.includes("shorts/")) {
//         videoId = url.split("/shorts/")[1]?.split("?")[0] || "";
//       } else if (url.includes("watch?v=")) {
//         videoId = url.split("v=")[1]?.split("&")[0] || "";
//       }

//       if (!videoId) return "";

//       return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${
//         withSound ? 0 : 1
//       }&controls=${withSound ? 1 : 0}&modestbranding=1&rel=0&playsinline=1&loop=1&playlist=${videoId}`;
//     } catch {
//       return "";
//     }
//   }

//   // Card video => muted
//   const embedUrl = getEmbedLink(product?.review_video_iframe, false);

//   // Modal video => sound enabled
//   const modalEmbedUrl = getEmbedLink(product?.review_video_iframe, true);

//   return (
//     <div className="relative aspect-[9/16] overflow-hidden rounded-lg border bg-black">
//       {/* YouTube Video */}
//       <iframe
//         src={embedUrl}
//         className="pointer-events-none h-full w-full"
//         allow="autoplay; encrypted-media"
//         allowFullScreen
//       />

//       {/* Click Overlay */}
//       <button
//         type="button"
//         onClick={() => onVideoOpen(modalEmbedUrl)}
//         className="absolute inset-0 z-10 cursor-pointer"
//         aria-label={`Open video for ${product?.product_name}`}
//       />

//       {/* Product Info */}
//       <div className="absolute bottom-2 left-2 right-2 z-20 flex items-center gap-2 rounded bg-white p-2">
//         <div className="w-14 shrink-0">
//           <Image
//             src={product?.image || noImage}
//             className="h-14 w-14 rounded object-cover"
//             width={100}
//             height={100}
//             alt={product?.product_name || "Product"}
//           />
//         </div>

//         <div className="min-w-0">
//          <Link href={`/products/${product?.slug}`} >
//           <p className="line-clamp-2 text-sm">{product?.product_name}</p>
//           </Link>

//           <p className="text-lg font-semibold">
//             {siteConfig.currency.shortForm}
//             {product?.new_price}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default WatchingVideoSlider;


"use client";

"use client";

import type { Product } from "@glossyglow/types/product.type";
import Image from "next/image";
import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, FreeMode } from "swiper/modules";
import { siteConfig } from "@glossyglow/config/site";
import noImage from "@public/assets/images/no-image.png";
import VideoModal from "@glossyglow/components/modals/VideoModal";
import Link from "next/link";

// Swiper CSS
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";

// Helper: YouTube Video ID বের করার ফাংশন
function extractYouTubeId(url?: string | null) {
  if (!url) return "";
  try {
    if (url.includes("youtu.be/")) {
      return url.split("/").pop()?.split("?")[0] || "";
    } else if (url.includes("shorts/")) {
      return url.split("/shorts/")[1]?.split("?")[0] || "";
    } else if (url.includes("watch?v=")) {
      return url.split("v=")[1]?.split("&")[0] || "";
    }
    return "";
  } catch {
    return "";
  }
}

const WatchingVideoSlider = ({ products }: { products: Product[] }) => {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState("");

  const handleVideoOpen = (url: string) => {
    setSelectedVideo(url);
    setVideoModalOpen(true);
  };

  return (
    <>
      <div className="w-full">
        {products?.length > 0 ? (
          <Swiper
            modules={[Pagination, Autoplay, FreeMode]}
            loop={true}
            freeMode={true}
            slidesPerView={2}
            spaceBetween={16}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            speed={900}
            breakpoints={{
              768: { slidesPerView: 3 },
              992: { slidesPerView: 4 },
              1100: { slidesPerView: 5 },
              1280: { slidesPerView: 6 },
            }}
            className="video-slider-image"
          >
            {products?.map((product, i) => (
              <SwiperSlide key={product?.id || i}>
                <VideoCard product={product} onVideoOpen={handleVideoOpen} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div>Loading...</div>
        )}
      </div>

      {/* Modal for Playing Video */}
      <VideoModal
        showModal={videoModalOpen}
        setShowModal={() => setVideoModalOpen(false)}
        url={selectedVideo}
      />
    </>
  );
};

interface VideoCardProps {
  product: Product;
  onVideoOpen: (url: string) => void;
}

const VideoCard = ({ product, onVideoOpen }: VideoCardProps) => {
  const videoId = extractYouTubeId(product?.review_video_iframe);

  // YouTube Thumbnail URL (hqdefault or hq720)
  const thumbnailUrl = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : null;

  // Modal এর জন্য ফুল সাউন্ড সহ Embed URL
  const modalEmbedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&controls=1&rel=0`
    : "";

  return (
    <div className="group relative aspect-[9/16] overflow-hidden rounded-xl border border-gray-200 bg-neutral-900 shadow-sm transition hover:shadow-md">
      {/* Video Thumbnail Facade */}
      {thumbnailUrl ? (
        <Image
          src={thumbnailUrl}
          alt={product?.product_name || "Video thumbnail"}
          width={360}
          height={640}
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 220px"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
          No Video Available
        </div>
      )}

      {/* Play Icon Badge */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600/90 text-white shadow-lg backdrop-blur transition-transform group-hover:scale-110">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="ml-0.5 h-6 w-6"
          >
            <path
              fillRule="evenodd"
              d="M4.5 5.653c0-1.427 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.573 0 3.286L7.28 19.99c-1.25.687-2.779-.217-2.779-1.643V5.653z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>

      {/* Click Trigger Overlay */}
      <button
        type="button"
        onClick={() => onVideoOpen(modalEmbedUrl)}
        className="absolute inset-0 z-10 cursor-pointer"
        aria-label={`Play video for ${product?.product_name}`}
      />

      {/* Product Info Bar */}
      <div className="absolute bottom-2 left-2 right-2 z-20 flex items-center gap-2 rounded-lg bg-white/95 p-2 shadow backdrop-blur-sm">
        <div className="w-12 shrink-0">
          <Image
            src={product?.image || noImage}
            className="h-12 w-12 rounded object-cover"
            width={48}
            height={48}
            alt={product?.product_name || "Product"}
          />
        </div>

        <div className="min-w-0 flex-1">
          <Link
            href={`/products/${product?.slug}`}
            className="block truncate text-xs font-medium text-gray-800 hover:text-blue-600"
          >
            {product?.product_name}
          </Link>

          <p className="text-sm font-bold text-gray-900">
            {siteConfig.currency.shortForm}
            {product?.new_price}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WatchingVideoSlider;