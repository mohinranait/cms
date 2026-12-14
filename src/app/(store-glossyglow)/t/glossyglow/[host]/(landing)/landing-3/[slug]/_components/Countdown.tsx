"use client";

import { useEffect, useState } from "react";
import { toBn } from "./utils";

const pad = (n: number) => toBn(String(n).padStart(2, "0"));

// Compact "2d 05:14:09" style countdown. expireTime is "YYYY-MM-DD HH:mm:ss"
export default function Countdown({ expireTime }: { expireTime: string }) {
  const target = new Date(String(expireTime).replace(" ", "T")).getTime();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!target) return;
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!target || left === 0) return null;
  if (left === null) return <span className="tabular-nums">--:--:--</span>;

  const days = Math.floor(left / 86400000);
  const time = [
    Math.floor((left / 3600000) % 24),
    Math.floor((left / 60000) % 60),
    Math.floor((left / 1000) % 60),
  ]
    .map(pad)
    .join(":");

  return (
    <span className="font-bold tabular-nums">
      {days > 0 && `${toBn(days)} দিন `}
      {time}
    </span>
  );
}
