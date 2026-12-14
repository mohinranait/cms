"use client";

import React, { useEffect, useRef } from "react";
import Modal from "@glossyglow/components/elements/Modal";

interface VideoModalProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  url?: string | null;
}

const VideoModal = ({ showModal, setShowModal, url }: VideoModalProps) => {
  const modalContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showModal) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        modalContentRef.current &&
        !modalContentRef.current.contains(event.target as Node)
      ) {
        setShowModal(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showModal, setShowModal]);

  return (
    <Modal showModal={showModal} setShowModal={setShowModal} bodyOnly>
      <div
        ref={modalContentRef}
        className="relative w-[92vw] max-w-4xl overflow-hidden rounded-xl bg-black shadow-2xl"
      >
        {url ? (
          <div className="aspect-video w-full">
            <iframe
              src={url}
              title="Product Review Video"
              className="h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center text-white">
            Video not available
          </div>
        )}
      </div>
    </Modal>
  );
};

export default VideoModal;
