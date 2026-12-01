"use client";

import { useEffect, useState } from "react";

type Props = { to: number; duration?: number; delay?: number };

/** Número que sube de 0 hasta `to` al cargar la página. */
export default function CountUp({ to, duration = 1400, delay = 400 }: Props) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * to));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => (frame = requestAnimationFrame(tick)), delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [to, duration, delay]);

  return (
    <>
      <span className="count-js">{value}</span>
      <noscript>{to}</noscript>
    </>
  );
}
