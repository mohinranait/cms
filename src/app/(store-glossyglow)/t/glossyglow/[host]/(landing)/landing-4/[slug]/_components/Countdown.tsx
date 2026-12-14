"use client";

import { useEffect, useState } from "react";
import { toBn } from "./utils";

const pad = (n: number) => toBn(String(n).padStart(2, "0"));

// expireTime comes from the API as "YYYY-MM-DD HH:mm:ss"
export default function Countdown({
  expireTime,
  boxed = false,
}: {
  expireTime: string;
  boxed?: boolean;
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

  if (!boxed) {
    return (
      <span className="font-semibold tabular-nums">
        {left === null ? "--:--:--" : units.map(([v]) => pad(v)).join(" : ")}
      </span>
    );
  }

  return (
    <div className="flex gap-1.5">
      {units.map(([value, label]) => (
        <span
          key={label}
          className="flex min-w-[2.9rem] flex-col items-center rounded-md bg-[color:var(--l4-dark)] px-1.5 py-1 text-[color:var(--l4-on-dark)]"
        >
          <span className="text-sm font-bold tabular-nums leading-tight">
            {left === null ? "--" : pad(value)}
          </span>
          <span className="text-[10px] opacity-70">{label}</span>
        </span>
      ))}
    </div>
  );
}
