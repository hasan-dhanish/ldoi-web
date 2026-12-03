# LDOI School ERP Website — Project Handover

**Project Path:** `c:\Users\Hasan\Desktop\H&F\website`  
**Repository:** `https://github.com/hasan-dhanish/ldoi-web.git` (`main` branch)  
**Live URL:** `https://hasan-dhanish.github.io/ldoi-web/`  
**Stack:** Vite + React + TypeScript + Tailwind CSS v4 + `framer-motion` + `lucide-react`

---

## 1. Company & Product Positioning
- **LDOI** is a **product-based company** (product-led with onboarding/implementation support) specializing in **ERP, POS, and Hardware Automation** (RFID gates, biometrics, smart bells).
- **Flagship launch product:** **LDOI School ERP** for educational institutions.
- **Website strategy:** *"Flagship-First, Platform-Ready"* — lead the homepage with LDOI School ERP while showcasing hardware automation natively inside the ERP & platform copy.

---

## 2. Current Design System (Emerald + Obsidian + Lime Pop)
Defined in `src/index.css` and component styles:
- **Primary:** `#064E3B` (Deep Emerald)
- **Accent:** `#10B981` (Vibrant Emerald)
- **Highlight:** `#D9FF43` (Subtle Lime Pop — used restrainedly for italic serif emphasis, active badges, and CTA accents)
- **Dark Sections / Surfaces:** `#09090B` (Obsidian)
- **Light Sections / Canvas:** `#F8FAFC` / `#FFFFFF` with `#E2E8F0` borders
- **Text:** `#18181B` (Primary), `#52525B` (Secondary)
- **Fonts (`index.html` + `src/index.css`):**
  - `Plus Jakarta Sans` (`.font-hero-display`) — Display headlines
  - `Instrument Serif` (`.font-serif-editorial`) — Editorial italic accents
  - `Manrope` — UI body & tabular metrics

---

## 3. Section-by-Section Architecture

| Order | Component | Anchor | Description |
| --- | --- | --- | --- |
| Nav | `src/components/TopNav.tsx` | — | Detached `.glass-nav-top` wordmark (`LDOI School ERP`), centered glass menu bar, and glassmorphic `Book a Demo` button with a `#064E3B` circle around the arrow that expands (`scale-[14]`) to fill the button on hover and scrolls to `#final-cta`. |
| 1 | `src/components/HeroSection.tsx` | `#top` | 2-layer scroll + mouse parallax window scene (`public/images/hero-campus-bg.jpg` + transparent-pane `public/images/hero-foreground.png`). 3-stage entrance: (1) scene images fade in, (2) 2-line headline rises from masks, (3) 4 `Floating3DCard` widgets zoom from outside the viewport (`z: 200` → `z: 60`) into place. Per-card hover spotlight only appears on the hovered card. |
| 2 | `src/components/LaptopShowcaseSection.tsx` | `#erp-preview` | Fits in one `100svh` screen. Includes an abstract architectural background (radial blooms, masked 56px grid, SVG contour arcs), looping `"One desk for [module]"` headline (`inline-grid` sizer locks horizontal position), and `ContainerScroll` (`src/components/ui/container-scroll-animation.tsx`, 38° → 0° tilt) framing `SchoolErpDemo`. |
| 2 (inside) | `src/components/SchoolErpDemo.tsx` | — | Interactive School ERP (`Overview` with 4 emerald-gradient KPI cards, `Attendance` roll call, `Fee Ledger` with search/filters & payment recording, `Timetable` day/grade switchers, `Hardware` node toggles). |
| 3 | `src/components/IntroductionSection.tsx` | `#introduction` | White (`bg-white`) editorial section with `Unified Records` & `Role-Based Access` cards on the left and `public/images/campus-courtyard.jpg` + floating `Campus Operations Sync` preview on the right. |
| 4 | `src/components/FeaturesSection.tsx` | `#features` | 11-module Bento grid (`Reports & Analytics` spans 4 columns) mixing `#09090B`, `#064E3B`, and white cards. |
| 5 | `src/components/PortalsSection.tsx` | `#portals` | Interactive 4-portal expanding strip (`01 Admin`, `02 Teacher`, `03 Parent`, `04 Student`). Hovering or clicking expands the active portal in `#09090B`/`#064E3B` with 3 highlights and a live-sync metric. |
| 6 | `src/components/HowItWorksSection.tsx` | `#how-it-works` | 3-step campus rollout guide on `#F8FAFC`. |
| 7 | `src/components/FinalCtaSection.tsx` | `#final-cta` / `#contact` | Rounded `#09090B` card with `#064E3B` top glow and conversational fill-in-the-blank demo request form (`your name`, `your school`, dropdown). |

*(Unused legacy/optional files still in `src/components/`: `WalkthroughModal.tsx`, `InteractiveDemoModal.tsx`, and `src/components/ui/text-scroll-animation.tsx`.)*

---

## 4. Key Technical Lessons & Gotchas Learned
1. **Windows `&` in folder path (`H&F`):** Running `npm run build` via `cmd.exe` wrappers splits at `&`. Always run TypeScript and Vite directly via Node:
   ```powershell
   node node_modules/typescript/bin/tsc -b; node node_modules/vite/bin/vite.js build
   ```
2. **Strict TypeScript (`tsconfig.app.json`):** `noUnusedLocals`, `noUnusedParameters`, and `erasableSyntaxOnly` are enabled; no `@/*` path alias is configured (use relative imports like `./ui/...`).
3. **3D CSS Hit-Testing on Tilted Cards:** Rotating a `245px` card by `±18°` around `z: 0` pushes half of the card behind `z = 0`, causing sibling/parent layers to block pointer events on 50% of the card. Keep tilted cards in positive Z (`z: 60`), set `relative z-20` on card columns, and `pointer-events-none` on overlapping center text wrappers.
4. **Framer Motion `whileHover` Leave Delay:** Putting a `delay` on a card's base `transition` prop causes `whileHover` exit to wait for that delay before settling back down. Always isolate delayed entrance animations onto an outer `motion.div` and keep an instant spring (`delay: 0`) on the inner hover `motion.div`.
5. **Glassmorphism + Opacity Animations:** Animating `opacity: 0 → 1` on elements with `backdrop-filter` causes Chromium to snap from transparent to blurred. Keep `.hero-glass-panel` at `opacity: 1` from frame 0 and animate position/scale instead.
6. **Locking Rotating Headline Position:** When cycling variable-width phrases next to static text (`One desk for ...`), wrap the rotating slot in `inline-grid` with an `invisible col-start-1 row-start-1` longest-phrase spacer so the prefix never shifts horizontally.
7. **Deployment:** GitHub Actions (`.github/workflows/deploy.yml`) builds `./dist` and deploys to GitHub Pages on push to `main`. Only push to Git when explicitly requested.

---

## 5. Suggested Next Steps for a New Session
1. **Uncommitted changes:** Review and commit/push the latest local edits (updated `HeroSection.tsx`, `IntroductionSection.tsx`, `PortalsSection.tsx`, `SchoolErpDemo.tsx`, `FinalCtaSection.tsx`, `TopNav.tsx`, `App.tsx`) when ready to deploy.
2. **Navigation & Multi-Vertical Alignment:** Update `TopNav.tsx` & footer links to match the **Products · Features · Portals · How It Works · About** IA, and optionally add a concise 3-pillar **LDOI Divisions** band (`School ERP` · `POS & Billing` · `Hardware Automation`) or expand the `#final-cta` dropdown options to include POS and hardware automation.
3. **Wire Form Submission:** Connect the `#final-cta` form in `FinalCtaSection.tsx` to a real backend/webhook, email service, or WhatsApp `wa.me` link.
4. **Cleanup:** Remove unused `WalkthroughModal.tsx`, `InteractiveDemoModal.tsx`, and `src/components/ui/text-scroll-animation.tsx` if no longer needed.
