"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { highlight } from "@/lib/highlight";

interface CodeBlockProps {
  code: string;
  label?: string;
}

export default function CodeBlock({ code, label }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const highlighted = highlight(code);

  return (
    <div className="code-surface relative overflow-hidden">
      {label && (
        <div
          className="px-4 py-2 font-body text-[12px] font-[500] text-[#777169]"
          style={{ borderBottom: "1px solid rgba(0,0,0,0.05)" }}
        >
          {label}
        </div>
      )}

      <div className="relative">
        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 p-1.5 rounded-md"
          style={{
            background: "rgba(245,242,239,0.9)",
            boxShadow: "rgba(0,0,0,0.06) 0px 0px 0px 1px",
            transition: "opacity 150ms ease",
          }}
          aria-label="Copy code"
        >
          {copied ? (
            <Check size={13} className="text-[#16a34a]" />
          ) : (
            <Copy size={13} className="text-[#777169]" />
          )}
        </button>

        <pre className="overflow-x-auto p-4 pr-12">
          <code
            className="sh-highlight"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
      </div>
    </div>
  );
}
