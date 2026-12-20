# Implementation Roadmap — sakith.me Premium 3D Transformation

## Architectural Decision
Preserve the zero-build static HTML5 + CSS3 + native ES Modules architecture for GitHub Pages (`CNAME`: `sakith.me`). Avoid introducing unnecessary build toolchains or rewriting working integrations (`assistant.js`, CLI, `Ctrl+K`, FormSubmit AJAX, 38-project gallery).

## Phased Execution Plan

- **Phase 0 — Discovery & Documentation**
  - Create `docs/EXISTING_SYSTEM_AUDIT.md`, `docs/IMPLEMENTATION_ROADMAP.md`, `docs/FEATURE_PRESERVATION_CHECKLIST.md`.
- **Phase 1 — Dark Cinematic Editorial Design System (`style.css`, `responsive.css`, `assistant.css`)**
  - Apply `#07090F` primary, `#0B101B` secondary, `#111827` elevated surface, `#3B82F6` electric blue, `#06B6D4` cyan, `#F8FAFC` / `#94A3B8` typography, and subtle dark-grey/translucent-blue borders.
  - Tone down neon purple clutter and disable distracting custom cursor trails; add `.skip-link` and `:focus-visible` accessibility rings.
- **Phase 2 — Modular Three.js Architecture (`js/three/`)**
  - Split `three-scene.js` into `js/three/utils.js`, `js/three/heroScene.js`, `js/three/techStackScene.js`, and `js/three/main.js`.
  - Lazy-load `techStackScene` via `IntersectionObserver` (`rootMargin: '250px'`), enforce adaptive DPR, WebGL fallback, background-tab pause, and clean resource disposal.
- **Phase 3 — 8 Structured Editorial Sections (`index.html`)**
  - Section 01: Immersive Hero (`"Hi, I'm Sakith."` / `"Engineering Digital Experiences."`, Explore Projects + Download CV + Live CLI).
  - Section 02: About Me (split layout with 3D Sakith portrait, philosophy, DMS + SLIIT profile, IDE tabs).
  - Section 03: Technology & Expertise (lazy-loaded 3D GLB constellation + 8 structured categories without fabricated percentages).
  - Section 04: Project Showcase (all 38 projects preserved + Case Study links on flagship builds).
  - Section 05: Professional Experience (dedicated career timeline for Data Management Systems Division 2 + SLIIT + MRC).
  - Section 06: Services (6 consistent capability cards + interactive 3D lightbulb CTA).
  - Section 07: Awards & Achievements (3 verified awards + Key Certifications strip).
  - Section 08: Contact (verified contact details, copy buttons, FormSubmit AJAX form).
- **Phase 4 — Dedicated Project Case-Study Route (`projects/index.html` + `js/projects-data.js`)**
  - Static GitHub Pages–compatible route `projects/?slug=<slug>` rendering Problem, Solution, Architecture, Stack, Responsibilities, Key Features, Screenshot, and Repo/Demo links for flagship projects.
- **Phase 5 & 6 — Preserved Features & GSAP ScrollTrigger Motion (`script.js`)**
  - Add GSAP `3.12.5` + `ScrollTrigger` for subtle, `prefers-reduced-motion`-safe editorial reveals; keep CLI, `Ctrl+K`, Chatbot, Search/Filter, Modal, and AJAX form intact.
- **Phase 7 & 8 — SEO, Accessibility, QA & Verification**
  - Update `site.webmanifest`, `sitemap.xml`, run automated HTML/JS/asset/security checks, update `docs/FEATURE_PRESERVATION_CHECKLIST.md`, and verify on Live Server (`http://127.0.0.1:5500`).
