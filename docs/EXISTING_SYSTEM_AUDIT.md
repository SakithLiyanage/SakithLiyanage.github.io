# Existing System Audit — sakith.me

**Audit Date:** 2026-12-20  
**Repository:** `c:\Users\user\Downloads\sakithliyanage.com`  
**Remote:** `https://github.com/SakithLiyanage/sakithliyanage.com.git` (`main`)  
**Canonical Domain:** `https://sakith.me/`

---

## 1. Framework, Runtime & Package Management
- **Framework:** Zero-build static HTML5 + CSS3 + Vanilla JavaScript + native browser ES Modules (`type="module"` with `<script type="importmap">`).
- **Package Manager / `package.json`:** None required. Static site deploys directly to GitHub Pages with zero build step.
- **External Runtime Libraries (CDN):**
  - `three@0.170.0` (`three.module.js` + `GLTFLoader.js`) via jsDelivr importmap.
  - `boxicons@2.1.4` icon font via unpkg.
  - Google Fonts (`Inter`, `Space Grotesk`, `JetBrains Mono`).
  - Google Analytics (`gtag.js`, `G-00BY6LSH6F`).

## 2. Routing & Entry Points
- **Primary Entry Point:** `index.html` (single-page anchored navigation: `#home`, `#about`, `#tech-skills`, `#services`, `#portfolio`, `#awards`, `#contact`).
- **Assets & Auxiliary Files:** `style.css`, `responsive.css`, `assistant.css`, `script.js`, `assistant.js`, `three-scene.js`, `site.webmanifest`, `sitemap.xml`, `robots.txt`, `llms.txt`, `CNAME`.

## 3. Project Database & Content Inventory
- **38 static `.portfolio-box` project records** inside `#portfolioGallery` in `index.html`.
- All 36 raster portfolio/hero images already optimized to `.webp` in `img/opt/` (originals preserved in `img/`).
- Verified flagship projects present: **Solvance**, **HEART (J26-SE-334)**, **BizPilot AI**, **SynapseCare**, **TrustFund**, **NovaPOS**, **BizNest**, **BuildMart & BuildMart Secure**, **UrbanCare**, **Ripple Studio**, **e-Grama**, **LangBridge**, **CreativeForge**, **MERN LMS**, **YieldCore**, **TuneLink**, **TradeSphere**, **Employee Management System (.NET 8)**, etc.
- *Note:* `DemSys` and `PulseVest` are **not** present in this repository and will not be fabricated.

## 4. Existing Interactive Integrations (Must Preserve)
- **Live CLI (`#heroTerminal` in `script.js`):** Interactive zsh-style terminal supporting `whoami`, `stack`, `skills`, `projects`, `experience`, `education`, `awards`, `github`, `neofetch`, `contact`, `ls`, `clear`, `help` + `ArrowUp`/`ArrowDown` history.
- **Command Palette (`#cmdPalette` in `script.js`):** `Ctrl+K` / `Cmd+K` global modal for section navigation, quick actions, and searching all 38 projects with keyboard arrows + `Enter`/`Escape`.
- **AI Personal Assistant (`#sakithAssistant`, `assistant.js`, `assistant.css`):** Knowledge-base chatbot with floating launcher, quick-reply chips, minimize/clear/close controls, and 3D Blender AI orb video (`img/ai-orb.webm/.mp4`).
- **GitHub Integration:** Profile/repo links (`github.com/SakithLiyanage`), contribution graph (`https://ghchart.rshah.org/SakithLiyanage`), and verified metrics (`42` public repos, `1,650+` past-year contributions, `2,700+` total).
- **Project Search & Filtering (`script.js`):** Live text search (`#projectSearch`), dynamic category count filters (`All Work`, `Web Development`, `AI, Cloud & Security`, `Mobile Apps`, `Branding`), `Show All 38 Projects` toggle, and Quick-View Modal (`#projectModal`).
- **Contact Form (`script.js`):** AJAX `fetch()` submission to `https://formsubmit.co/ajax/sakithchanlaka2004@gmail.com` with inline `#formStatus` feedback, toast notification (`#saToast`), and one-click Copy buttons for email/phone.
- **CV Download & Social Links:** `img/resume.pdf` + LinkedIn, GitHub, WhatsApp, YouTube with `rel="noopener noreferrer"`.

## 5. Existing 3D & Blender Assets
- **GLB Model:** `models/tech-core.glb` (`64.1 KB`, `1,320` verts, exported from `blender/tech_core.blend`).
- **3D Video Loops (EEVEE + AgX):**
  - `#about`: `img/about-avatar.webm/.mp4` (`blender/sakith_about_avatar.blend`)
  - `#services .proposal`: `img/idea-animation.webm/.mp4` (`blender/idea_bulb.blend`)
  - `#saToggle`: `img/ai-orb.webm/.mp4` (`blender/ai_orb.blend`)
- **Current Three.js File:** Monolithic `three-scene.js` — needs modularization into `js/three/` with lazy loading and explicit GPU disposal.

## 6. SEO, Deployment & Security Baseline
- **SEO:** Canonical `https://sakith.me/`, Open Graph (`img/og-card.jpg`), Twitter Card, 6 JSON-LD structured data blocks (`WebSite`, `ProfilePage`, `Person`, `FAQPage`, `ItemList` Services, `ItemList` Projects, `BreadcrumbList`), `sitemap.xml`, `robots.txt`, `llms.txt`, `site.webmanifest`.
- **Deployment:** GitHub Pages via `CNAME` (`sakith.me`).
- **Secrets / Env Vars:** None present or exposed in client code.
- **Baseline Checks:** `node --check` passes (`exit 0`) on `script.js`, `assistant.js`, `three-scene.js`; zero missing local `img/` references; zero build errors.
