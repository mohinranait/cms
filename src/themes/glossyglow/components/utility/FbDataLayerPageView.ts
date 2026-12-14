"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { pushFbEvent } from "@glossyglow/lib/fb-datalayer";
import { generateUniqueId } from "@glossyglow/utils/get-unique";

export default function FbDataLayerPageView(): null {
  const pathname = usePathname();
  const mounted = useRef(false);

  useEffect(() => {
    // প্রথমবার mount হওয়ার সময় window load এর জন্য অপেক্ষা না করে সাথে সাথেই ফায়ার করা যায়,
    // কারণ এটা শুধু dataLayer push, script load এর উপর নির্ভরশীল না।
    pushFbEvent("PageView", { eventId: generateUniqueId() });
    mounted.current = true;
  }, [pathname]);

  return null;
}
