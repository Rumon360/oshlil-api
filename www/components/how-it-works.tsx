"use client";

import { useEffect, useRef } from "react";
import { SplitSquareVertical, Search, BarChart2 } from "lucide-react";

const steps = [
  {
    Icon: SplitSquareVertical,
    step: "01",
    title: "Split",
    description:
      "Incoming text is split into individual word tokens and overlapping 25-character semantic chunks (12-char overlap), covering both exact matches and contextual phrases.",
  },
  {
    Icon: Search,
    step: "02",
    title: "Embed",
    description:
      "Each chunk is sent to an Upstash Vector index as a raw text query. The index handles embedding and retrieves the most semantically similar offensive phrase from the training dataset.",
  },
  {
    Icon: BarChart2,
    step: "03",
    title: "Score",
    description:
      "The highest similarity score is compared against thresholds — 0.95 for word-level hits, 0.86 for semantic chunks. Exceeding either returns a flag with the matched phrase.",
  },
];

export default function HowItWorks() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add("animate");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <p className="font-body font-[500] text-[12px] uppercase tracking-[0.7px] text-[#777169] mb-3">
          How it works
        </p>
        <h2
          className="font-display font-[300] text-black mb-12"
          style={{ fontSize: "36px", lineHeight: 1.17 }}
        >
          Semantic similarity in three steps
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map(({ Icon, step, title, description }, i) => (
            <div
              key={step}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="card p-6 fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <Icon size={20} className="text-black mb-4" strokeWidth={1.5} />
              <p className="font-body font-[500] text-[12px] text-[#777169] mb-2 tracking-[0.14px]">
                {step}
              </p>
              <h3 className="font-display font-[300] text-black mb-3 text-[24px] leading-[1.17]">
                {title}
              </h3>
              <p className="font-body font-[400] text-[#4e4e4e] text-[16px] tracking-[0.16px] leading-[1.5]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
