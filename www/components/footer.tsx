export default function Footer() {
  return (
    <footer
      className="bg-white py-10 px-6"
      style={{ borderTop: "1px solid rgba(0,0,0,0.05)" }}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="font-display font-[500] text-[18px] text-black block mb-1">
            Oshlil API
          </span>
          <span className="font-body font-[400] text-[13px] text-[#777169] tracking-[0.14px]">
            Bangla and English content moderation API
          </span>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-body font-[400] text-[12px] text-[#777169]">
            Built with Hono · Cloudflare Workers · Upstash Vector
          </span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-white text-[13px] px-3 py-1.5"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
