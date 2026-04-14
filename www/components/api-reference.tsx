"use client";

import { useState } from "react";
import CodeBlock from "@/components/ui/code-block";

const REQUEST_EXAMPLE = `POST / HTTP/1.1
Content-Type: application/json

{
  "message": "আপনার টেক্সট এখানে"
}`;

const RESPONSE_FLAGGED = `{
  "isOshlil": true,
  "score": 0.9712,
  "flaggedFor": "matched offensive phrase"
}`;

const RESPONSE_CLEAN = `{
  "isOshlil": false,
  "score": 0.3241
}`;

const ERROR_CODES = [
  { code: "400", meaning: 'Missing or empty "message" field' },
  { code: "406", meaning: "Content-Type header is not application/json" },
  { code: "413", meaning: "Message exceeds 1 000 characters" },
  { code: "500", meaning: "Internal server error" },
];

export default function ApiReference() {
  const [responseTab, setResponseTab] = useState<"flagged" | "clean">(
    "flagged"
  );

  return (
    <section id="api-reference" className="bg-[#f5f5f5] py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <p className="font-body font-[500] text-[12px] uppercase tracking-[0.7px] text-[#777169] mb-3">
          API Reference
        </p>
        <h2
          className="font-display font-[300] text-black mb-2"
          style={{ fontSize: "36px", lineHeight: 1.17 }}
        >
          One endpoint
        </h2>
        <p
          className="font-body font-[400] text-[#4e4e4e] mb-10"
          style={{ fontSize: "16px", lineHeight: 1.5, letterSpacing: "0.16px" }}
        >
          Send text, receive a moderation verdict.
        </p>

        {/* Endpoint badge */}
        <div
          className="inline-flex items-center gap-3 mb-10 px-4 py-2.5 rounded-xl bg-white"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <span className="btn-black text-[12px] px-2.5 py-0.5 pointer-events-none rounded-full">
            POST
          </span>
          <code className="font-mono text-[14px] text-black">/</code>
          <span
            className="font-body text-[13px] text-[#777169]"
            style={{ letterSpacing: "0.14px" }}
          >
            {process.env.NEXT_PUBLIC_API_URL ||
              "https://your-worker.workers.dev"}
          </span>
        </div>

        {/* Request / Response grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
          {/* Request */}
          <div>
            <p className="font-body font-[500] text-[14px] text-black mb-3">
              Request
            </p>
            <CodeBlock code={REQUEST_EXAMPLE} label="HTTP" />
          </div>

          {/* Response */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <p className="font-body font-[500] text-[14px] text-black">
                Response
              </p>
              <div className="flex gap-1 ml-auto">
                {(["flagged", "clean"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setResponseTab(tab)}
                    className={`text-[12px] font-body font-[500] px-3 py-1 rounded-full transition-colors duration-150 capitalize ${
                      responseTab === tab ? "bg-black text-white" : "text-[#777169]"
                    }`}
                    style={
                      responseTab !== tab
                        ? { background: "rgba(245,242,239,0.8)" }
                        : {}
                    }
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <CodeBlock
              key={responseTab}
              code={
                responseTab === "flagged" ? RESPONSE_FLAGGED : RESPONSE_CLEAN
              }
              label="JSON"
            />
          </div>
        </div>

        {/* Error codes */}
        <p className="font-body font-[500] text-[14px] text-black mb-3">
          Error codes
        </p>
        <div
          className="rounded-[16px] overflow-hidden bg-white"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          {ERROR_CODES.map((row, i) => (
            <div
              key={row.code}
              className="flex items-center gap-6 px-5 py-3.5"
              style={{
                background: i % 2 === 0 ? "#ffffff" : "#f9f9f9",
                borderTop: i > 0 ? "1px solid rgba(0,0,0,0.04)" : "none",
              }}
            >
              <code className="font-mono text-[13px] font-[400] text-black w-10 shrink-0">
                {row.code}
              </code>
              <span
                className="font-body font-[400] text-[#4e4e4e] text-[14px]"
                style={{ letterSpacing: "0.14px" }}
              >
                {row.meaning}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
