"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

const format = (n: number, prefix: string, suffix: string) =>
  `${n < 0 ? "-" : ""}${prefix}${Math.round(Math.abs(n)).toLocaleString("en-US")}${suffix}`;

// Counts up from 0 to the value. Shows the final value straight away if the user prefers reduced motion.
export default function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  duration = 0.9,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = format(value, prefix, suffix);
        return;
      }

      const state = { n: 0 };
      gsap.to(state, {
        n: value,
        duration,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = format(state.n, prefix, suffix);
        },
      });
    },
    { dependencies: [value], scope: ref }
  );

  return (
    <span ref={ref} className={className}>
      {format(value, prefix, suffix)}
    </span>
  );
}
