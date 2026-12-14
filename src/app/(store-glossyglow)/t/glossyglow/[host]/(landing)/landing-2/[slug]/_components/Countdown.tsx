"use client";

import { useEffect, useState } from "react";
import { toBn } from "./utils";

const pad = (n: number) => toBn(String(n).padStart(2, "0"));

// expireTime comes from the API as "YYYY-MM-DD HH:mm:ss"
export default function Countdown({
  expireTime,
  className = "",
}: {
  expireTime: string;
  className?: string;
}) {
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

  const ms = left ?? 0;
  const units: Array<[number, string]> = [
    [Math.floor(ms / 86400000), "দিন"],
    [Math.floor((ms / 3600000) % 24), "ঘণ্টা"],
    [Math.floor((ms / 60000) % 60), "মিনিট"],
    [Math.floor((ms / 1000) % 60), "সেকেন্ড"],
  ];

  return (
    <div className={`flex items-baseline gap-3 tabular-nums ${className}`}>
      {units.map(([value, label], index) => (
          <span key={label} className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold sm:text-3xl">
              {left === null ? "--" : pad(value)}
            </span>
            <span className="text-xs opacity-70">{label}</span>
            {index < 3 && <span className="ml-2 opacity-40">:</span>}
          </span>
      ))}
    </div>
  );
}
