"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// ** Import Util Functions
import getCountDownValues from "../../utils/countdown";

const Timer = ({ targetDate }: { targetDate?: string }) => {
  const countDownDate = new Date(targetDate as string).getTime();

  const [countDown, setCountDown] = useState(
    countDownDate - new Date().getTime(),
  );

  const [days, hours, minutes, seconds] = getCountDownValues(countDown);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountDown(countDownDate - new Date().getTime());
    }, 1000);

    return () => clearInterval(interval);
  }, [countDownDate]);

  return (
    <>
      <div className="sale-counter flex gap-1">
        <p
          className="count-num text-base font-semibold font-title "
          suppressHydrationWarning
        >
          {String(days).padStart(2,'0')}
        </p>
        :
        <p
          className="count-num text-base font-semibold font-title "
          suppressHydrationWarning
        >
          {String(hours).padStart(2, "0")}
        </p>
        :
        <p
          className="count-num text-base font-semibold font-title "
          suppressHydrationWarning
        >
          {String(minutes).padStart(2, "0")}
        </p>
        :
        <p
          className="count-num text-base font-semibold font-title "
          suppressHydrationWarning
        >
          {String(seconds).padStart(2, "0")}
        </p>
      </div>
    </>
  );
};

export default Timer;
