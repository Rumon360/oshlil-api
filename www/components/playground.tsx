"use client";

import { useState, useRef } from "react";
import { Loader2 } from "lucide-react";
import ScoreBar from "@/components/ui/score-bar";

interface ApiResult {
  isOshlil: boolean;
  score: number;
  flaggedFor?: string;
}

const MAX_CHARS = 1000;
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function Playground() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultKey, setResultKey] = useState(0);

  const check = async () => {
    if (!message.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim() }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          (data as { error?: string }).error ?? `HTTP ${res.status}`
        );
      }

      const data: ApiResult = await res.json();
      setResultKey((k) => k + 1);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const charsLeft = MAX_CHARS - message.length;

  return (
    <section id="playground" className="bg-[#f5f5f5] py-20 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Section label */}
        <p className="font-body font-[500] text-[12px] uppercase tracking-[0.7px] text-[#777169] mb-3">
          Playground
        </p>

        {/* Section heading */}
        <h2
          className="font-display font-[300] text-black mb-8"
          style={{ fontSize: "36px", lineHeight: 1.17 }}
        >
          Try it live
        </h2>

        {/* Card */}
        <div className="card p-6">
          {/* Textarea */}
          <div className="relative mb-4">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, MAX_CHARS))}
              placeholder="Type Bangla text here..."
              disabled={loading}
              rows={4}
              className="w-full resize-none pb-3 font-body text-[16px] leading-[1.5] text-black placeholder:text-[#777169] border-0 outline-none bg-transparent disabled:opacity-50"
              style={{
                borderBottom: "1px solid rgba(0,0,0,0.08)",
              }}
            />
            <span
              className="absolute bottom-3 right-0 text-[12px] font-body font-[500]"
              style={{ color: charsLeft < 50 ? "#ef4444" : "#777169" }}
            >
              {charsLeft}
            </span>
          </div>

          {/* Error */}
          {error && (
            <p className="text-[14px] font-body text-[#ef4444] mb-4">{error}</p>
          )}

          {/* Action row */}
          <div className="flex items-center justify-end">
            <button
              onClick={check}
              disabled={!message.trim() || loading}
              className="btn-black flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ activeScale: "none" } as React.CSSProperties}
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              Check
            </button>
          </div>

          {/* Result */}
          {result && (
            <div
              key={resultKey}
              className="mt-6 pt-6 fade-up animate"
              style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}
            >
              {/* Verdict + flaggedFor */}
              <div className="flex items-center gap-3 flex-wrap">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-full text-[13px] font-body font-[500] text-white"
                  style={{
                    background: result.isOshlil ? "#ef4444" : "#16a34a",
                  }}
                >
                  {result.isOshlil ? "FLAGGED" : "CLEAN"}
                </span>

                {result.flaggedFor && (
                  <span
                    className="inline-flex items-center px-3 py-1 rounded-full text-[13px] font-body font-[400] text-[#4e4e4e]"
                    style={{
                      background: "rgba(245,242,239,0.8)",
                      boxShadow: "rgba(0,0,0,0.06) 0px 0px 0px 1px",
                    }}
                  >
                    matched: &ldquo;{result.flaggedFor}&rdquo;
                  </span>
                )}
              </div>

              <ScoreBar
                key={resultKey}
                score={result.score}
                flagged={result.isOshlil}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
