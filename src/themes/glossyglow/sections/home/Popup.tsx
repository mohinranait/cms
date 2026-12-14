"use client";
import type { SitePopup } from "@glossyglow/types/settings.type";
import { cn } from "@glossyglow/utils";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/themes/shared/navigation";
import Modal from "@glossyglow/components/elements/Modal";


interface PopupProps {
  popup: SitePopup | null | undefined;
}

const Popup = ({popup}: PopupProps) => {
  const [showPopup, setShowPopup] = useState(!!popup?.show_website_popup);

  if (!popup?.show_website_popup) return null; // Don't render the popup if it's not set to show

  return (
    <Modal
      showModal={showPopup}
      bodyOnly={true}
      setShowModal={setShowPopup}
      title={"Popup"}
    >
      <div className="w-[350px] md:w-[700px] 2xl:w-[900px]">
        <Link
          href={popup?.popup_url || "/"}
          onClick={(e) => !popup?.popup_url && e.preventDefault()}
          className={cn(
            "h-full w-full",
            !popup?.popup_url ? "cursor-default" : "cursor-pointer"
          )}
        >
          {popup?.popup_image && (
            <Image
              src={popup?.popup_image}
              alt="popup"
              width={900}
              height={650}
              style={{ aspectRatio: "initial" }} // Fix aspect ratio
              className="w-full h-full object-cover"
            />
          )}
        </Link>
      </div>
    </Modal>
  );
};

export default Popup;
