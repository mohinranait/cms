"use client";

import React, { useState } from "react";
import { RxCopy } from "react-icons/rx";
import { useProductInteractive } from "./ProductInteractiveContext";

export default function ProductBarcode({
  initialBarcode,
}: {
  initialBarcode?: string | null;
}) {
  const context = useProductInteractive();
  const barcode = context.barcode !== undefined ? context.barcode : initialBarcode;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (barcode) {
      navigator.clipboard.writeText(barcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!barcode) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      <p className="text-slate-700 font-semibold text-base lg:text-lg">
        Barcode:
      </p>

      <p
        title="Select a variant to see barcode"
        className="
          text-secondary
          text-base
          lg:text-lg
          font-mono
          break-all
        "
      >
        {barcode || "N/A"}
      </p>

      <button
        title="Copy Barcode"
        onClick={handleCopy}
        className="
          flex
          w-fit
          items-center
          gap-1
          text-sm
          border
          border-gray-200
          px-3
          py-1.5
          rounded-lg
          hover:bg-blue-50
          transition
        "
      >
        {copied ? (
          "Copied!"
        ) : (
          <>
            <RxCopy className="text-base" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}
