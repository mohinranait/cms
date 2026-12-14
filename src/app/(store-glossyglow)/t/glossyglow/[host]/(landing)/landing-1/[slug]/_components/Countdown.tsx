"use client";

import { useEffect, useState } from "react";
import { toBn } from "./utils";

const pad = (n: number) => toBn(String(n).padStart(2, "0"));

interface RemainingTime {
  done: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const getRemaining = (target: number): RemainingTime => {
  const diff = Math.max(0, target - Date.now());
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

// expireTime comes from the API as "YYYY-MM-DD HH:mm:ss"
export default function Countdown({
  expireTime,
  variant = "light",
}: {
  expireTime: string;
  variant?: "light" | "dark";
}) {
  const target = new Date(String(expireTime).replace(" ", "T")).getTime();
  const [time, setTime] = useState<RemainingTime | null>(null);

  useEffect(() => {
    if (!target) return;
    setTime(getRemaining(target));
    const id = setInterval(() => setTime(getRemaining(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!target || time?.done) return null;

  const units: Array<[string, number | undefined]> = [
    ["দিন", time?.days],
    ["ঘণ্টা", time?.hours],
    ["মিনিট", time?.minutes],
    ["সেকেন্ড", time?.seconds],
  ];

  const box =
    variant === "dark"
      ? "bg-white/10 text-white ring-1 ring-white/15"
      : "bg-white text-[color:var(--lp-ink)] ring-1 ring-[color:var(--lp-line)] shadow-sm";

  return (
    <div className="flex items-center gap-2">
      {units.map(([label, value]) => (
        <div
          key={label}
          className={`${box} flex min-w-[3.4rem] flex-col items-center rounded-xl px-2 py-1.5`}
        >
          <span className="text-lg font-bold tabular-nums leading-tight">
            {value === undefined ? "--" : pad(value)}
          </span>
          <span className="text-[10px] opacity-70">{label}</span>
        </div>
      ))}
    </div>
  );
}
