# UI CHANGE PROMPT (paste into Claude Code / your coding agent)

You are upgrading my existing Next.js 16 portfolio "Inpheonyx" (tkapat.xyz).
Stack: React 19, Tailwind v4, GSAP (+ @gsap/react, SplitText), Framer Motion, pnpm.

## HARD CONSTRAINTS
- KEEP the current theme: dark, cosmic, minimal, calm, glassmorphic.
- KEEP positions and look of existing elements EXACTLY: name top-left,
  clock top-right, vertical outlined YEAR stamp, rotated quote bottom-left,
  floating glass nav bottom-center, 3-section home pager (01/02/03),
  white text on black with the single accent #FFAE0B.
- KEEP my fonts (Google Fonts via next/font): Poiret One (display), Ubuntu
  (identity), Audiowide (tech labels), Leckerli One (accents), JetBrains Mono
  (code details). Do not introduce new fonts.
- REUSE my GlassSurface and GlassElements components. Do not rewrite their
  look. They are expensive to render: use them only on SMALL elements (nav
  pill, clock, buttons, icon chips, max 3 per screen). Use the lightweight
  `.glass-lite` CSS class for big panels.
- Every animation uses GSAP (useGSAP, scoped, auto-cleanup) and respects
  prefers-reduced-motion. Framer Motion only for layout/enter-exit.

## VISUAL ENHANCEMENTS (subtle, premium, not flashy)
1. Page transitions: fade + 24px rise + slight blur-to-sharp, 0.8s power3.out.
2. Titles: SplitText char reveal with masks (yPercent 110 -> 0, stagger .03).
3. Soft cursor-follow glow (desktop only), faint twinkling starfield canvas
   with mouse parallax above the video.
4. Buttons/nav: magnetic hover (max 12px), arrow rotate kept as is.
5. Cards: gentle 3D tilt (max 6 deg), thin 1px white/20 borders, inset top
   highlight, hover brightens border toward #FFAE0B at low opacity.
6. Loading screen: keep navy #001f3a + progress ring, but tie progress to
   real asset readiness and finish with a ring-to-content expand transition.
7. Section dots/progress indicator on paged views.

## PAGES TO BUILD
A) /projects  — list, same paged glass layout as now, one project per page,
   card shows cover, name, one-liner, type badge, tech chips, "View project".
B) /projects/[slug] — sections in order: Name, one-line description,
   Objective, Project type badge (Personal / University group project /
   Project under faculty guidance), How it works (simple steps),
   Technologies used (+ what each is used for), Hardware (only if any),
   Working proof (GitHub button, Live link button, image/video gallery with
   lightbox).
C) /publications — list; /publications/[slug] — Title, Authors (each name a
   clickable LinkedIn link), Abstract, Published in, Achievements.
D) /contact — exactly 4 items: Email (tirthadeepkapat06@gmail.com, with copy
   button), LinkedIn, Instagram, X. Nothing else.
E) Nav: add Publications and Contact to the existing bottom glass pill without
   changing its style, radius, or blur.

## BACKGROUND VIDEOS (Higgsfield)
Technical spec for all clips: 1920x1080, 24fps, 8-10 s, seamless loop, NO text,
NO people, NO logos, slow camera motion, very dark (mostly black with deep
navy/violet tones), low contrast so white text stays readable, no audio.
Export both .webm and .mp4, each <= 3 MB, plus a .jpg poster frame.
Tip for a perfect loop: generate a still keyframe first, then animate it in
Higgsfield image-to-video using the same image as start and end frame (or
crossfade the last 1 s onto the first 1 s in an editor).

Prompt 1 — HOME (earth.mp4 replacement):
"Cinematic slow orbital shot of planet Earth at night from low orbit, city
lights glowing warm gold along the dark continents, thin blue atmospheric
rim light, subtle stars, very slow forward drift, ultra realistic, deep black
space, soft film grain, calm and minimal, no text, seamless loop."

Prompt 2 — PROJECTS (cosmos.mp4 replacement):
"Slow drifting through a dark nebula with faint violet and deep blue gas
clouds, tiny sparkling stars, gentle parallax depth, floating cosmic dust
particles, ultra smooth camera glide, dark moody, cinematic, high detail, no
text, seamless loop."

Prompt 3 — PUBLICATIONS:
"Abstract dark space of softly glowing constellation lines connecting tiny
stars, like a faint star map, slow rotation, deep navy to black gradient,
subtle golden accent glints, elegant and scientific, minimal, no text,
seamless loop."

Prompt 4 — CONTACT:
"Quiet view of a distant spiral galaxy slowly rotating in the lower corner of
a black sky, faint stardust, very gentle camera push-in, warm amber core and
cool blue arms, serene and minimal, lots of empty dark space, no text,
seamless loop."

Prompt 5 — OPTIONAL LOADING BACKDROP:
"Single glowing point of light expanding into a thin circular ring in dark
space, soft lens bloom, ring slowly pulsing, navy blue background, minimal,
no text, seamless loop."

Wire them through one `VideoBackdrop` component (poster, preload metadata,
pause on hidden tab, static poster when reduced-motion), opacity 0.3-0.4,
crossfade between routes.

## ACCEPTANCE CRITERIA
- Home looks identical in layout to the current version, only smoother.
- No console errors, no layout overflow at 360px, 768px, 1440px.
- Glass effect still visible on nav, clock, and buttons; no jank when
  scrolling or switching sections (target 60fps).
- Lighthouse Performance >= 85, Accessibility >= 95.
- All content comes from /data/projects.ts and /data/publications.ts so
  adding an entry requires no component changes.