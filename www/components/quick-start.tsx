"use client";

import { useState } from "react";
import CodeBlock from "@/components/ui/code-block";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://your-worker.workers.dev";

const TABS = [
  {
    id: "curl" as const,
    label: "curl",
    code: `curl -X POST ${API_URL} \\
  -H "Content-Type: application/json" \\
  -d '{"message": "আপনার টেক্সট এখানে"}'`,
  },
  {
    id: "javascript" as const,
    label: "JavaScript",
    code: `const res = await fetch("${API_URL}", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "আপনার টেক্সট এখানে" }),
});

const data = await res.json();
// { isOshlil: false, score: 0.3241 }
// { isOshlil: true, score: 0.9712, flaggedFor: "..." }
console.log(data);`,
  },
  {
    id: "python" as const,
    label: "Python",
    code: `import requests

response = requests.post(
    "${API_URL}",
    json={"message": "আপনার টেক্সট এখানে"},
)

data = response.json()
# {'isOshlil': False, 'score': 0.3241}
# {'isOshlil': True, 'score': 0.9712, 'flaggedFor': '...'}
print(data)`,
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function QuickStart() {
  const [active, setActive] = useState<TabId>("curl");
  const [fading, setFading] = useState(false);

  const handleTab = (id: TabId) => {
    if (id === active) return;
    setFading(true);
    setTimeout(() => {
      setActive(id);
      setFading(false);
    }, 100);
  };

  const current = TABS.find((t) => t.id === active)!;

  return (
    <section id="quick-start" className="bg-white py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <p className="font-body font-[500] text-[12px] uppercase tracking-[0.7px] text-[#777169] mb-3">
          Quick start
        </p>
        <h2
          className="font-display font-[300] text-black mb-8"
          style={{ fontSize: "36px", lineHeight: 1.17 }}
        >
          Integrate in minutes
        </h2>

        {/* Tab bar */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTab(tab.id)}
              className={`text-[13px] font-body font-[500] px-4 py-1.5 rounded-full transition-colors duration-150 ${
                active === tab.id ? "bg-black text-white" : "text-[#777169]"
              }`}
              style={
                active !== tab.id
                  ? {
                      background: "rgba(245,242,239,0.8)",
                      boxShadow: "rgba(0,0,0,0.06) 0px 0px 0px 1px",
                    }
                  : {}
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Code block with blur crossfade */}
        <div
          style={{
            opacity: fading ? 0 : 1,
            filter: fading ? "blur(2px)" : "blur(0px)",
            transition: "opacity 150ms ease, filter 150ms ease",
          }}
        >
          <CodeBlock key={active} code={current.code} />
        </div>
      </div>
    </section>
  );
}
