export default function Hero() {
  return (
    <section className="bg-white pt-24 pb-20 px-6">
      <div className="max-w-5xl mx-auto text-center">
        {/* Badge pill */}
        <div className="inline-flex items-center gap-2 mb-8">
          <span
            className="text-[13px] font-body font-[500] text-[#777169] px-3 py-1 rounded-full"
            style={{
              background: "rgba(245, 242, 239, 0.8)",
              boxShadow:
                "rgba(0,0,0,0.075) 0px 0px 0px 0.5px inset, rgba(78,50,23,0.04) 0px 2px 8px",
            }}
          >
            Bangla &middot; Semantic &middot; Cloudflare Workers
          </span>
        </div>

        {/* Display heading */}
        <h1
          className="font-display font-[300] text-black mb-5 leading-[1.08] tracking-[-0.96px]"
          style={{
            fontSize: "clamp(40px, 6vw, 64px)",
          }}
        >
          Offensive content
          <br />
          detected.
        </h1>

        {/* Subtitle */}
        <p className="font-body font-[400] text-[#4e4e4e] max-w-xl mx-auto mb-10 text-[18px] leading-[1.6] tracking-[0.18px]">
          A semantic content moderation API for <strong>Bangla</strong> and{" "}
          <strong>English</strong> Language. Splits text into word-level and
          semantic chunks, then queries an <strong>Upstash</strong> Vector index
          for similarity.
        </p>

        {/* CTA buttons */}
        <div className="flex items-center justify-center gap-3 mb-14 flex-wrap">
          <a href="#playground" className="btn-warm">
            Try the playground ↓
          </a>
          <a href="#api-reference" className="btn-white">
            Read the docs
          </a>
        </div>

        {/* Stat pills */}
        <div
          className="flex items-center justify-center gap-3 flex-wrap pt-8"
          style={{
            borderTop: "1px solid rgba(0,0,0,0.05)",
          }}
        >
          {[
            { label: "Similarity threshold", value: "0.86" },
            { label: "Max input", value: "1 000 chars" },
            { label: "Vector DB", value: "Upstash" },
            { label: "Runtime", value: "Cloudflare Workers" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#f5f5f5]"
              style={{ boxShadow: "rgba(0,0,0,0.04) 0px 1px 2px" }}
            >
              <span className="text-[13px] font-body font-[400] text-[#777169]">
                {stat.label}
              </span>
              <span className="text-[13px] font-body font-[500] text-black">
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
