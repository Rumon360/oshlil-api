# oshlil Frontend Design Spec
**Date:** 2026-04-11
**Scope:** Next.js 15 showcase + documentation site for the oshlil API

---

## 1. Overview

Single-page marketing + documentation site for **oshlil** — a semantic content moderation API for the Bangla language. The site showcases the API with a live playground, explains how it works, and serves as the complete reference for developers integrating it.

**Primary goals:**
1. Let developers try the API immediately, no setup required
2. Give them everything they need to integrate in under 5 minutes
3. Communicate trust through polish — clean design signals a reliable API

---

## 2. Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 App Router | Standard, Vercel-optimized |
| Styling | Tailwind CSS v4 | Utility-first, pairs well with design system |
| Display font | Cormorant (Google Fonts, weight 300) | Closest open substitute for Waldenburg — ethereal, thin, elegant |
| Body font | Inter (Google Fonts) | Matches DESIGN.md spec exactly |
| Mono font | Geist Mono (next/font) | Matches DESIGN.md, available as Next.js font |
| Syntax highlighting | `sugar-high` | Lightweight, zero-config |
| Icons | `lucide-react` | Minimal, consistent |
| No animation lib needed | CSS transitions only | Playground + badge transitions are simple |

---

## 3. Visual System (from DESIGN.md)

### Colors
- Background: `#ffffff` / `#f5f5f5`
- Warm surface: `rgba(245, 242, 239, 0.8)`
- Text primary: `#000000`
- Text secondary: `#4e4e4e`
- Text muted: `#777169`
- Border: `#e5e5e5` / `rgba(0,0,0,0.05)`
- Flagged accent: `#ef4444` (red — outside DESIGN.md palette, functional only)
- Clean accent: `#16a34a` (green — functional only)

### Shadows (multi-layer at sub-0.1 opacity)
- Card: `rgba(0,0,0,0.06) 0px 0px 0px 1px, rgba(0,0,0,0.04) 0px 1px 2px, rgba(0,0,0,0.04) 0px 2px 4px`
- Button (white pill): `rgba(0,0,0,0.4) 0px 0px 1px, rgba(0,0,0,0.04) 0px 4px 4px`
- Warm CTA: `rgba(78,50,23,0.04) 0px 6px 16px`
- Inset edge: `rgba(0,0,0,0.075) 0px 0px 0px 0.5px inset`

### Typography
- Display: Cormorant weight 300, tight line-height, negative letter-spacing (−0.96px at hero size)
- Body: Inter weight 400–500, +0.14–0.18px letter-spacing
- Code: Geist Mono weight 400, relaxed line-height 1.85
- CTA uppercase label: Inter weight 700 uppercase, +0.7px letter-spacing

### Buttons
- **Primary black pill**: `bg-black text-white rounded-full px-[14px]`
- **White pill**: white bg, pill radius, card-level shadow
- **Warm stone pill**: `rgba(245,242,239,0.8)` bg, 30px radius, warm shadow — used for primary hero CTA
- `:active` on all buttons: `scale(0.97)` transform, 160ms ease-out

### Cards
- White background, 20px radius, card shadow
- Content padding: 24px

### Border radius scale: 8px (inputs) → 16–20px (cards) → 30px (warm CTA) → 9999px (pill buttons)

---

## 4. Page Structure

Single scrolling page with sticky nav. Five content sections plus footer.

```
[Navbar]
[Hero]
[Playground]
[How It Works]
[API Reference]
[Quick Start]
[Footer]
```

### 4.1 Navbar

Sticky, `position: sticky top-0`, white bg, `border-bottom: rgba(0,0,0,0.05)`.

- **Left:** "oshlil" logotype — Cormorant weight 300, 20px, black
- **Right:** Two pill buttons — "GitHub" (white pill) + "Try it free" (black pill)
- **Mobile (<1024px):** logotype only, hamburger toggles nav links

### 4.2 Hero

Centered, white background. Generous vertical padding (120px top, 96px bottom).

Layout:
```
[small badge pill: "Bangla · Semantic · Cloudflare Workers"]
[display heading: "Offensive content,\ndetected."]
[subtitle: one line describing what the API does]
[two CTA buttons: warm-stone "Try the playground ↓" + white-pill "Read the docs"]
[horizontal divider of 3 stat pills: "0.86 threshold" · "1000 char limit" · "Upstash Vector"]
```

- Heading: Cormorant weight 300, 64px desktop / 40px mobile, line-height 1.08, letter-spacing −0.96px
- Subtitle: Inter weight 400, 18px, line-height 1.60, letter-spacing 0.18px, `#4e4e4e`
- Badge pill: Inter weight 500, 13px, warm stone bg, inset shadow

### 4.3 Playground

Light gray background (`#f5f5f5`) section. Max-width centered card.

```
[section label: "Playground"]
[section heading: "Try it live"]
[card: white, 20px radius, card shadow]
  [textarea: "Type Bangla text here..." placeholder, 1000 char counter bottom-right]
  [row: char count left · "Check" button right (black pill)]
  [result area — hidden until first request]
    [verdict badge: "FLAGGED" red pill OR "CLEAN" green pill]
    [score bar: 0→1 range, threshold marker at 0.86, filled bar animates in]
    [flaggedFor pill: shown only when flagged, muted text]
```

**Score bar animation:**
- Width transitions from 0 → actual score over 400ms, `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out)
- Color: green below 0.86, red at/above 0.86
- Threshold line at 86% position, labeled "0.86"

**Loading state:**
- Button shows spinner (CSS border-spin, not an image)
- Textarea disabled during request
- Result area shows skeleton shimmer

**Error state:**
- Inline error message below textarea, `#ef4444` text, fade-in 200ms

**Interaction details (Emil philosophy):**
- Button `:active` → `scale(0.97)`, 160ms ease-out
- Score bar enters with `@starting-style` (opacity: 0, width: 0) → actual values
- Result card entrance: `translateY(8px) opacity(0)` → rest, 250ms ease-out
- No animation on the "Check" keyboard shortcut (Enter key) — only on button click

### 4.4 How It Works

White background. Three equal cards in a row (stacks on mobile).

Each card:
- Icon (lucide-react, 20px, black)
- Step number (Inter 12px weight 500, warm gray)
- Title (Cormorant weight 300, 24px)
- Description (Inter weight 400, 16px, +0.16px tracking, `#4e4e4e`)

**Card 1 — Split**
Text → word-level tokens + semantic 25-char chunks (12-char overlap)

**Card 2 — Embed**
Each chunk queried against Upstash Vector index (semantic similarity search)

**Card 3 — Score**
Highest match score compared to thresholds (0.95 word / 0.86 semantic) → verdict

Cards enter with stagger: 0ms / 60ms / 120ms delay, `translateY(8px) opacity(0)` → rest, triggered by IntersectionObserver.

### 4.5 API Reference

Light gray background. Max-width centered.

```
[section heading: "API Reference"]
[endpoint block: POST / — styled as code badge]
[two-column on desktop: Request | Response (stacks mobile)]
  [Request panel: JSON code block with headers]
  [Response panels: "Flagged" tab + "Clean" tab, toggle between]
[Error codes table]
```

**Endpoint badge:**
- `POST` in black pill + `/` in mono text — inline, clean

**Code blocks:**
- Geist Mono 13px, line-height 1.85
- White bg, 16px radius, card shadow, inset edge shadow
- Copy button top-right (lucide `Copy` icon → `Check` icon on copy, 1.5s reset)
- Syntax highlighting via `sugar-high`

**Error codes table:**
| Code | Meaning |
|---|---|
| 400 | Missing `message` field |
| 406 | Content-Type not `application/json` |
| 413 | Message exceeds 1000 characters |
| 500 | Internal error |

Clean table: no visible borders, alternating `#f5f5f5` row bg.

### 4.6 Quick Start

White background. Three tab buttons (curl / JavaScript / Python). One code block below, swaps on tab click.

Tab bar:
- Pill tabs, active = black bg white text, inactive = warm stone bg
- Tab switch: content fades out (opacity 0, 100ms) → content fades in (opacity 1, 150ms) with `filter: blur(2px)` during crossfade to smooth the swap

Code for each tab:
- **curl**: `curl -X POST ... -d '{"message":"..."}'`
- **JavaScript**: `fetch()` with async/await
- **Python**: `requests.post()` with json param

All blocks have copy button.

### 4.7 Footer

Simple. White bg, single centered row.
- Left: "oshlil" logotype + "Bangla content moderation API"
- Right: GitHub link (white pill)
- Bottom micro text: "Built with Hono · Cloudflare Workers · Upstash Vector"

---

## 5. Responsive Behavior

| Breakpoint | Change |
|---|---|
| < 1024px | Hamburger nav, single-column cards, hero font scales to 40px |
| < 640px | Playground card full-width, API reference panels stack, tabs scroll |

---

## 6. Animations Summary (Emil rules applied)

| Element | Animation | Duration | Easing | Notes |
|---|---|---|---|---|
| Button press | `scale(0.97)` | 160ms | ease-out | All pressable elements |
| Score bar fill | width 0→value | 400ms | `cubic-bezier(0.23,1,0.32,1)` | @starting-style |
| Result card entry | translateY(8px)→0, opacity 0→1 | 250ms | ease-out | On API response |
| How-it-works cards | translateY(8px)→0, opacity 0→1 | 300ms | ease-out | Staggered 0/60/120ms |
| Tab content swap | blur+opacity crossfade | 100ms out + 150ms in | ease | Prevents jarring swap |
| Copy button icon | opacity swap | 150ms | ease | Copy→Check |
| Navbar border | appears on scroll | instant | — | JS scroll listener |

**Never animated:** keyboard shortcut submissions, hover states on touch, elements seen >100× daily.

**`prefers-reduced-motion`:** All `transform`-based motion removed; opacity/color transitions retained.

---

## 7. Project File Structure

```
www/
├── app/
│   ├── layout.tsx          # fonts, metadata, globals
│   ├── page.tsx            # composes all sections
│   └── globals.css         # CSS variables, base styles, custom easings
├── components/
│   ├── navbar.tsx
│   ├── hero.tsx
│   ├── playground.tsx      # live API demo with state
│   ├── how-it-works.tsx
│   ├── api-reference.tsx   # code blocks, error table
│   ├── quick-start.tsx     # tab switcher + code blocks
│   ├── footer.tsx
│   └── ui/
│       ├── code-block.tsx  # reusable: syntax highlight + copy
│       └── score-bar.tsx   # animated score visualization
├── lib/
│   └── highlight.ts        # sugar-high wrapper
├── public/
│   └── (static assets)
├── package.json
├── tailwind.config.ts
├── next.config.ts
└── DESIGN.md               # (already exists)
```

---

## 8. API Integration

The playground POSTs to the deployed Cloudflare Worker URL. The API URL is hardcoded as an env variable (`NEXT_PUBLIC_API_URL`). The API already has CORS enabled (`app.use(cors())`).

Request flow:
1. User types text → clicks "Check" (or presses button)
2. `fetch(NEXT_PUBLIC_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) })`
3. Parse JSON response → animate result card in
4. On error (network / 5xx) → show inline error message

No API key needed for the playground — the Cloudflare Worker URL is public.
