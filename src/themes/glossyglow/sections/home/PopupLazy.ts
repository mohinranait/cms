"use client";
import dynamic from "next/dynamic";

// `ssr: false` is only allowed inside Client Components
const PopupLazy = dynamic(() => import("./Popup"), { ssr: false });

export default PopupLazy;
