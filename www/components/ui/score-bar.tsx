"use client";

import { useEffect, useRef, useState } from "react";

interface ScoreBarProps {
  score: number;
  flagged: boolean;
}

export default function ScoreBar({ score, flagged }: ScoreBarProps) {
  const [width, setWidth] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 400;
    const target = Math.min(Math.max(score, 0), 1);

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic approximation
      const eased = 1 - Math.pow(1 - progress, 3);
      setWidth(eased * target * 100);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [score]);

  const barColor = flagged ? "#ef4444" : "#16a34a";
  const THRESHOLD = 86; // percent

  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-2">
        <span
          className="text-[13px] font-body font-[500] text-[#777169]"
          style={{ letterSpacing: "0.14px" }}
        >
          Similarity score
        </span>
        <span className="text-[13px] font-body font-[500] text-black">
          {score.toFixed(4)}
        </span>
      </div>

      {/* Track */}
      <div
        className="relative h-2 rounded-full overflow-visible"
        style={{
          background: "#f5f5f5",
          boxShadow: "rgba(0,0,0,0.06) 0px 0px 0px 1px inset",
        }}
      >
        {/* Fill */}
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${width}%`, background: barColor }}
        />

        {/* Threshold marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-[2px] h-4 rounded-full bg-[#777169] opacity-60"
          style={{ left: `${THRESHOLD}%` }}
        />
      </div>

      {/* Threshold label */}
      <div className="relative h-5 mt-1">
        <span
          className="absolute text-[11px] font-body font-[500] text-[#777169]"
          style={{ left: `${THRESHOLD}%`, transform: "translateX(-50%)" }}
        >
          0.86
        </span>
      </div>
    </div>
  );
}
