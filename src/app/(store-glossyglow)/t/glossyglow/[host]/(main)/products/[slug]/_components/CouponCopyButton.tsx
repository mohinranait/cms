"use client";

import React from "react";
import CopyToClipboard from "react-copy-to-clipboard";
import { IoCopy } from "react-icons/io5";
import { toast } from "react-toastify";

export default function CouponCopyButton({ code }: { code?: string | null }) {
  if (!code) return null;

  return (
    <CopyToClipboard
      text={code}
      onCopy={() => toast.success("copied")}
    >
      <IoCopy
        size={20}
        className="text-primary ml-1 cursor-pointer active:scale-90"
      />
    </CopyToClipboard>
  );
}
