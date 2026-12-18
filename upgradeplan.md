# INPHEONYX UPGRADE — ENGINEERING PLAN

## 0. GOLDEN RULES (do not break)
1. DO NOT change the layout, positions, sizes or look of existing elements:
   HUD (name top-left, clock top-right, YEAR stamp, rotated quote, bottom glass nav),
   the 3-section home pager, fonts, colors (#FFAE0B accent).
2. Reuse GlassSurface / GlassElements. Never delete them.
3. Glass budget: max 3 SVG-filter glass elements visible per screen, each small
   (nav pill, clock pill, buttons, icon chips). Big panels use cheap CSS glass.
4. Every animation must be cleaned up (useGSAP / gsap.context) and respect
   prefers-reduced-motion.

---------------------------------------------------------------------
## 1. PHASE 1 — BUG FIXES (do first, commit separately)

### 1.1 Dependencies
- Remove `gsap-trial`. Use `gsap` + `@gsap/react`.
```ts
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(SplitText, useGSAP);
```
- Fix pnpm-workspace.yaml: replace the placeholder values
  `sharp: true` and `unrs-resolver: true` (or delete the allowBuilds block).

### 1.2 Routing
- Rename app/Projects -> app/projects (lowercase). Add redirect in next.config.ts
  (skip if using static export; then keep a tiny app/Projects/page.tsx that
  calls redirect("/projects")):
```ts
async redirects() {
  return [{ source: "/Projects", destination: "/projects", permanent: true }];
}
```
- sidebar.tsx: `href="\Projects"` -> `href="/projects"`.
- Sidebar buttons: About -> opens About modal (state lifted to page.tsx),
  Gallery -> /gallery (or disabled with a "soon" tooltip until built),
  Add Publications + Contact buttons (see Phase 3).

### 1.3 sidebar.tsx stray backticks
Wrong: className="` ${ubuntulight.className} ..."
Right:
```tsx
className={cn(ubuntulight.className, "text-sm tracking-wide")}
```

### 1.4 Wheel/touch pager — one reusable hook (replace duplicated logic in
SectionLayout.tsx and Projects/page.tsx)
```ts
// hooks/usePager.ts
import { useEffect, useRef, useState, useCallback } from "react";

export function usePager(length: number, lockMs = 1000) {
  const [index, setIndex] = useState(0);
  const locked = useRef(false);
  const touchY = useRef<number | null>(null);
  const indexRef = useRef(0);
  indexRef.current = index;

  const go = useCallback((dir: 1 | -1) => {
    if (locked.current) return;
    const next = indexRef.current + dir;
    if (next < 0 || next > length - 1) return;      // correct boundaries
    locked.current = true;
    setIndex(next);
    setTimeout(() => (locked.current = false), lockMs); // ref-based lock
  }, [length, lockMs]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 50) return;
      go(e.deltaY > 0 ? 1 : -1);
    };
    const onStart = (e: TouchEvent) => (touchY.current = e.touches[0].clientY);
    const onEnd = (e: TouchEvent) => {
      if (touchY.current == null) return;
      const diff = touchY.current - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 60) go(diff > 0 ? 1 : -1);
      touchY.current = null;
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown"].includes(e.key)) go(1);
      if (["ArrowUp", "PageUp"].includes(e.key)) go(-1);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => { /* remove all 4 listeners */ };
  }, [go]);

  return { index, setIndex, go };
}
```
Listeners are now bound once (not on every state change).
Fix the "Computer Sceince" typo -> "Computer Science".

### 1.5 Loading screen tied to real readiness
```ts
// loadingPage.tsx — progress = real assets, minimum 800ms for smoothness
const ready = await Promise.all([
  document.fonts.ready,
  new Promise<void>((r) => { video.oncanplaythrough = () => r(); }),
  new Promise((r) => setTimeout(r, 800)),
]);
```
Animate the counter with gsap.to(obj, {val:100, onUpdate}) instead of a
10ms setInterval.

### 1.6 Misc
- photobox.tsx references /tirtha.jpg which does not exist -> add the file or
  hide the component. Use next/image with width/height.
- Remove unused imports (InfoBox, About, Photobox, Cards, unused fonts).
- fonts.ts: JetBrains Mono weight 100 is too thin to read -> use variable
  font (omit `weight`) or 300/400. Use `display: "swap"` on all fonts.
- Merge GlassSurface + GlassElements into one component (see 2.2). Keep both
  export names as thin wrappers so existing imports keep working.
- Projects page: replace `tech_stack: "Projects"` bug; the stack card must
  read from the real `technologies` field.
- Replace `fixed` children inside FullPage with normal flow + max-height
  (fixes overlap on small screens). Use `100dvh`, not `100vh`.
- Add `<meta viewport>` via Next `viewport` export and `generateMetadata`
  per page (title, description, OG image).

---------------------------------------------------------------------
## 2. PHASE 2 — PERFORMANCE & SHARED SYSTEMS

### 2.1 VideoBackdrop (one component for every page)
```tsx
// components/VideoBackdrop.tsx
"use client";
import { useEffect, useRef } from "react";

export default function VideoBackdrop({
  src, poster, opacity = 0.3,
}: { src: string; poster: string; opacity?: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current; if (!v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { v.pause(); return; }
    const onVis = () => (document.hidden ? v.pause() : v.play().catch(() => {}));
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <video
      ref={ref} autoPlay muted loop playsInline preload="metadata"
      poster={poster} style={{ opacity }}
      className="fixed inset-0 -z-10 h-full w-full object-cover"
    >
      <source src={`${src}.webm`} type="video/webm" />
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
```
Rules: every video <= 3 MB, 1080p, 24fps, no audio track, always ship a
poster .jpg. Home earth video keeps opacity 0.3 (same look as today).

### 2.2 Glass performance (reuse, don't replace)
- ResizeObserver callback -> debounce 150ms, and only re-generate the
  displacement map if size changed > 4px.
- Use `useId()` for filter ids (prevents duplicate-id collisions).
- Memoize: `export default memo(GlassSurface)`.
- Render the SVG-filter path only when ALL are true: Chromium, width*height
  < 120_000 px², not mobile (matchMedia("(pointer: coarse)")), and element is
  in viewport (IntersectionObserver). Otherwise use the CSS fallback class.
- New tiny helper for large areas:
```css
/* globals.css */
.glass-lite {
  background: rgb(255 255 255 / 0.06);
  backdrop-filter: blur(14px) saturate(1.4);
  border: 1px solid rgb(255 255 255 / 0.18);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25);
}
```
  Big cards (project cards, abstract panels, contact panel) = `.glass-lite`.
  Small things (nav pill, clock, CTA buttons, social icon chips) = GlassSurface.

---------------------------------------------------------------------
## 3. PHASE 3 — NEW ROUTES

```
app/
├── projects/
│   ├── page.tsx                 # list (paged / grid)
│   └── [slug]/page.tsx          # single project
├── publications/
│   ├── page.tsx                 # list
│   └── [slug]/page.tsx          # single publication
├── contact/page.tsx
└── data/
    ├── types.ts
    ├── projects.ts
    └── publications.ts
```
Add Publications + Contact to the bottom nav WITHOUT changing the pill style
(widen the pill from 320 to ~400px or use icons; keep same radius/blur).

### 3.1 Types
```ts
// data/types.ts
export type ProjectType = "personal" | "university-group" | "faculty-guided";

export interface Project {
  slug: string;                    // "vidya"
  name: string;
  tagline: string;                 // one line
  objective: string;
  type: ProjectType;
  guide?: string;                  // faculty name if type = faculty-guided
  teamSize?: number;
  howItWorks: string[];            // simple steps, plain words
  technologies: { name: string; usedFor: string }[];
  hardware?: { name: string; usedFor: string }[];
  proof: {
    repo?: string;
    live?: string;
    media: { type: "image" | "video"; src: string; alt: string; caption?: string }[];
  };
  year?: number;
  cover: string;
}

export interface Publication {
  slug: string;
  title: string;
  authors: { name: string; linkedin?: string }[];
  abstract: string;
  publishedIn: string;             // journal / conference + year
  achievements: string[];
  link?: string;                   // DOI / paper URL (optional)
}
```

### 3.2 Data example (fill from the project details already in the repo)
```ts
// data/projects.ts
export const projects: Project[] = [
  {
    slug: "vidya",
    name: "VIDYA",
    tagline: "A smart school management system",
    objective: "Replace paper registers with one simple dashboard...",
    type: "personal",
    howItWorks: [
      "Admin adds students and teachers.",
      "Teachers mark attendance each day.",
      "Parents/teachers message directly inside the app.",
    ],
    technologies: [
      { name: "Next.js", usedFor: "Frontend and routing" },
      { name: "Tailwind CSS", usedFor: "Styling" },
    ],
    proof: { repo: "https://github.com/...", live: "https://vidya-rouge.vercel.app/", media: [] },
    cover: "/projects/vidya/cover.jpg",
  },
];
export const getProject = (slug: string) => projects.find(p => p.slug === slug);
```
Keep all content in /data so adding a project = adding one object.

### 3.3 Project page (server component + client animation wrapper)
```tsx
// app/projects/[slug]/page.tsx
import { notFound } from "next/navigation";
import { projects, getProject } from "@/data/projects";

export function generateStaticParams() {
  return projects.map(p => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  return p ? { title: `${p.name} — Tirthadeep`, description: p.tagline } : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;                 // Next 16: params is a Promise
  const project = getProject(slug);
  if (!project) notFound();
  return <ProjectView project={project} />;      // "use client" component with GSAP
}
```
Section order on the page (top to bottom, one scrollable column; keep
the same glass-frame style used on the current Projects page):
1. Back link (← Projects) + prev/next project
2. Name (Audiowide) + one-liner (Poiret One) + type badge (+ guide name)
3. Objective
4. How it works (numbered steps, plain words)
5. Technologies (chip list: name + what it was used for)
6. Hardware (render section only if `hardware?.length`)
7. Working proof: buttons [GitHub] [Live site] (render only if present),
   then media gallery (images with lightbox, videos with controls,
   preload="none", poster)
 
### 3.4 Projects list page
- Keep the existing paged look (wheel/touch via usePager) but each page now
  shows a project card: cover, name, tagline, type badge, tech chips,
  button "View project →" -> /projects/[slug].
- Add dot indicators + keyboard arrows.
- Below 768px: switch to a normal vertical card list (no hijacked wheel).

### 3.5 Publications
- List page: cards with title, publishedIn, first 2 authors, "Read →".
- Detail page sections in order: Title, Authors, Abstract, Published in,
  Achievements. Authors are links:
```tsx
{pub.authors.map(a => a.linkedin
  ? <a key={a.name} href={a.linkedin} target="_blank" rel="noopener noreferrer"
       className="underline decoration-white/30 hover:decoration-[#FFAE0B]">{a.name}</a>
  : <span key={a.name}>{a.name}</span>)}
```
- Add JSON-LD `ScholarlyArticle` for SEO (optional but nice).

### 3.6 Contact page (only 4 items)
```ts
export const contacts = [
  { label: "Email",     href: "mailto:tirthadeepkapat06@gmail.com", text: "tirthadeepkapat06@gmail.com", icon: FiMail },
  { label: "LinkedIn",  href: "<your linkedin url>",  icon: FaLinkedinIn },
  { label: "Instagram", href: "<your instagram url>", icon: FaInstagram },
  { label: "X",         href: "<your x url>",         icon: FaXTwitter },
];
```
- 4 large rows/cards, each = `.glass-lite` card with a small GlassSurface icon
  chip. Email has a "copy" button (navigator.clipboard + toast "Copied").
- External links: target="_blank" rel="noopener noreferrer", aria-label set.
- No form, no backend.

---------------------------------------------------------------------
## 4. PHASE 4 — ENHANCED GSAP ANIMATIONS (same theme)

1. Page transitions: app/template.tsx wraps children; on mount
   gsap.fromTo(el, {opacity:0, y:24, filter:"blur(8px)"}, {opacity:1, y:0,
   filter:"blur(0px)", duration:.8, ease:"power3.out"}).
2. Always use useGSAP with `scope` so everything auto-reverts:
```tsx
const root = useRef(null);
useGSAP(() => {
  const split = SplitText.create(".title", { type: "chars", mask: "chars" });
  gsap.from(split.chars, { yPercent: 110, stagger: 0.03, duration: .9, ease: "expo.out" });
  gsap.from(".reveal", { opacity: 0, y: 30, stagger: .1, scrollTrigger: ... });
}, { scope: root });
```
3. Section reveals on detail pages: ScrollTrigger (register plugin), `.reveal`
   elements fade-up with stagger, once.
4. Cards: subtle tilt on hover (gsap.quickTo for rotateX/rotateY, max 6°) —
   disabled on touch.
5. Magnetic effect on nav buttons (gsap.quickTo, 12px max).
6. Cursor-follow soft glow (radial-gradient div, 300px, opacity .15) —
   desktop only.
7. Starfield: lightweight <canvas> with ~120 twinkling stars + parallax by
   mouse, layered above video (z -5). Pause when tab hidden.
8. Home section change: crossfade titles (out .3s, in .6s), arrow rotate
   stays as-is.
9. Wrap ALL motion in:
```ts
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => { /* animations */ });
```

---------------------------------------------------------------------
## 5. PHASE 5 — QA CHECKLIST
- [ ] `pnpm build` passes with zero TS/ESLint errors
- [ ] Works on Chrome, Firefox, Safari (glass fallback visible)
- [ ] Mobile 360px: no horizontal scroll, pager disabled where needed
- [ ] Lighthouse: Performance >= 85, Accessibility >= 95
- [ ] Keyboard navigation + visible focus ring on all links/buttons
- [ ] No console errors, no 404 assets (/tirtha.jpg etc.)
- [ ] Reduced-motion mode shows static, readable site
- [ ] All external links open in new tab with rel="noopener noreferrer"
- [ ] Old /Projects URL redirects to /projects
- [ ] Each project has at least cover + repo link; optional parts hide cleanly
- [ ] Videos <= 3 MB each, posters present
- [ ] Open Graph image + favicon set

## 6. COMMIT ORDER
1) bug-fixes  2) shared hooks/components  3) data + routes
4) projects  5) publications  6) contact  7) animations  8) new videos  9) QA