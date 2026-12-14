"use client";

import { useEffect, useState } from "react";
import styles from "../landing.module.css";
import { toBn } from "./utils";

const pad = (n: number) => toBn(String(n).padStart(2, "0"));

// expireTime comes from the API as "YYYY-MM-DD HH:mm:ss"
export default function Countdown({
  expireTime,
  title = "অফার শেষ হতে বাকি",
}: {
  expireTime: string;
  title?: string;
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

  const t = Math.floor((left ?? 0) / 1000);
  const units: Array<[number, string]> = [
    [Math.floor(t / 86400), "দিন"],
    [Math.floor((t % 86400) / 3600), "ঘণ্টা"],
    [Math.floor((t % 3600) / 60), "মিনিট"],
    [t % 60, "সেকেন্ড"],
  ];

  return (
    <div className={styles.timerCard}>
      <p className={styles.timerTitle}>{title}</p>
      <div className={styles.timer}>
        {units.map(([value, label]) => (
          <div key={label} className={styles.tb}>
            <b>{left === null ? "০০" : pad(value)}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
