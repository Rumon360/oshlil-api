import Link from "next/link";

export default function Navbar() {
  return (
    <header
      className="sticky top-0 z-50 bg-white"
      style={{ borderBottom: "1px solid rgba(0,0,0,0.05)" }}
    >
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logotype */}
        <span className="font-display text-[20px] font-[500] tracking-tight select-none">
          Oshlil API
        </span>

        {/* CTAs */}
        <div className="flex items-center gap-2">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-white text-[13px] px-3 py-1.5"
          >
            GitHub
          </a>
          <a href="#playground" className="btn-black text-[13px] px-3 py-1.5">
            Try it
          </a>
        </div>
      </div>
    </header>
  );
}
