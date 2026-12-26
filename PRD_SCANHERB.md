# Product Requirements Document (PRD) — ScanHerb: Scientific Botanical Intelligence

---

## 1. Document Control & Metadata

*   **Project Name**: ScanHerb
*   **Version**: 2.0.0 (AAA Hardened)
*   **Target Environments**: Google AI Studio, Vibe Coding, Standalone Web (React, Vite, TypeScript, Express)
*   **Status**: Approved & Verified
*   **Core Team Contact**: julioortiz2096@gmail.com

---

## 2. Executive Summary & Core Value Proposition

ScanHerb is a premium, high-fidelity full-stack web application designed to bridge the gap between traditional herbal medicine, modern pharmacognosy, and generative AI. 

The application serves as a **Scientific Botanical Intelligence and Alchemical Assistant** (named Herbi), empowering users to:
1.  **Identify** wild plants and medicinal herbs with high-confidence computer vision analysis.
2.  **Verify** clinical safety profiles against their own chronic conditions, active medications, and physiological states.
3.  **Synthesize** and compound customized alchemical remedies using an intelligent chemical affinity engine.
4.  **Track** long-term botanical extractions (macerations, tinctures, infusions) through a specialized time-dilation calendar.

---

## 3. Brand Identity & Visual Design System (UDSF)

ScanHerb adheres to the **Universal Design System Framework (UDSF)**, evoking an atmosphere of a clean, state-of-the-art modern scientific laboratory housed inside an ancient, high-end botanical conservatory.

### A. The "Apothecary Lab" Color Palette
*   **Bone White (`#FDFCF5` / `#FAF8F3`)**: The absolute canvas primary backdrop. Evokes clean ivory workspace surfaces, natural parchment sheets, and high-contrast, eye-safe clinical readability.
*   **Olive Green (`#7C9082` / `#2E362F`)**: Used for brand highlights, primary buttons, structural lines, headings, and clinical verification markers. Represents chlorophyllic depth, health, and calm authority.
*   **Gold / Golden Ore (`#D4AF37` / `#C59E28`)**: Used exclusively for premium indicators, alchemical markers, active states, score overlays, and level-up indicators. Represents the luxury of refined materials.
*   **Forest Charcoal Black (`#1A1C19` / `#111210`)**: Standard text color, primary header background, and card borders. Delivers high contrast (WCAG AA compliant) and visual weight.

### B. Typography & Sizing
*   **Display / Titles**: Playfair Display (with elegant, high-contrast serif pairings) for botanical nomenclature and alchemical module headers.
*   **UI Controls / Body**: Inter / Sans-Serif. Labels inside badges, chips, buttons, or navigation bars must sit on exactly one line and NEVER wrap or hyphenate.
*   **Nested Border Radius Rule**: `Inner Radius = Outer Radius - Padding`. Standard outer card radius is `24px`, inner items scale to `16px` or `12px` to prevent visual overlapping.

---

## 4. Functional Specifications & Modules

### Module 1: Molecular Vision Scanner
*   **Input Types**: WebRTC Live Camera feed (with zoom and environment optimization) or Manual File Upload (JPEG/PNG with Drag-and-Drop support).
*   **Identification Logic**: Integrates Gemini-2.5-Flash Vision to analyze morphological features (leaf vein patterns, margin types, apex shape, flower petal geometry).
*   **Analysis Output**:
    *   Binomial Botanical Classification (Family, Genus, Species).
    *   Confidence Index ($0.00$ to $1.00$).
    *   Primary Phytochemical Biomolecules (Active compounds like flavonoids, saponins, tannins, alkaloids).
    *   Pharmacological Action Summary & Traditional Alchemical Uses.
    *   **Clinical Safety Warnings**: Explicit, high-visibility indicators alerting the user to look-alikes, contraindications, and dosage guidelines.

### Module 2: Smart Alchemical Synthesizer (The Lab)
*   **Inventory Input**: Users add and maintain active botanical ingredients in their alchemical cabinet.
*   **Synergy Engine**: Computes molecular affinity between selected herbs (e.g., matching compounds that complement or antagonize one another).
*   **AI Compounding Report**: Generates a botanical synergy score (from 0 to 100), detailed chemical action overview, safety alerts based on user profile, and preparation instructions.

### Module 3: Extraction Tracker & Time-Dilation Calendar
*   **Creation Flow**: Set up maceration batches, selecting active herbs, menstruum carrier (e.g., alcohol, oil, glycerine), ratios, and maturation dates.
*   **Visual Interface**: Calendar grids tracking current maturation progress, reminding users to shake batches daily, and showing astronomical/lunar alignment overlays (UDSF Luxury Atmospheric detail).
*   **Degradation Simulator**: Model chemical active extraction concentration levels over time with a simulated curve.

### Module 4: Symptom Finder & Safety Guardian
*   **Natural Language Query**: Users enter symptoms (e.g., "insomnio leve", "digestión pesada").
*   **Symptom Matching**: The AI returns a list of highly compatible botanical candidates filtered by the user's geographical region, climate conditions, and individual health contraindications.
*   **Safety Intercepts**: If a matched herb is contraindicated with the user's profile, a prominent warning card is rendered with an active bypass-blocker.

### Module 5: Monetization & Codex Premium
*   **Paywall Integration**: Embedded RevenueCat Web Billing API configuration.
*   **Premium Entitlements**: Advanced molecular synthesis reports, real-time climate regional search filters, and unlimited scan history are gated behind a monthly ($4.99) or annual ($39.99) subscription.

---

## 5. Technical Architecture & Data Security

```
                                  [ Client-Side (React SPA) ]
                                    /                     \
       (Local Cache)               /                       \          (Authentication)
     +---------------+            /                         \        +-----------------+
     |  safeStorage  |<==========+                           +======>|  Supabase Auth   |
     +---------------+            \                         /        +-----------------+
                                   \                       /
                                    \                     /
                                     v                   v
                          [ AppSec: CryptoJS ]   [ RevenueCat SDK ]
                                     |                   |
                                (AES-256 Enc)      (Premium State)
                                     |
                                     v
                          +-------------------------+
                          |   Persistent Storage    |
                          |   ------------------    |
                          |   Firebase Firestore    |
                          |   Supabase Profiles     |
                          +-------------------------+
```

### A. Core Tech Stack
*   **Frontend**: React (v18+), Vite, TypeScript, Tailwind CSS.
*   **Routing**: React Router (`HashRouter` to prevent runtime 404s inside sandboxed nested folder structures).
*   **Animations**: Framer Motion (`framer-motion`).
*   **State Management**: React state hooks coupled with highly responsive, error-guarded global sync hooks.

### B. Security Architecture (AppSec Protocol)
1.  **Client-Side Zero-Knowledge**: Sensitive healthcare indicators (pregnancy status, chronic illnesses, active prescription medications) are classified as Highly Sensitive Personal Information (HSPI).
2.  **AES-256 Encryption**: Prior to database writing or cloud synchronization, the user profile is serialized and encrypted client-side using `CryptoJS.AES` with a secure localized salt key (`ScanHerb_AppSec_v1`).
3.  **Encrypted Cloud Sync**: The encrypted ciphertext string is synchronized to Firebase Firestore under the user's localized hardware `deviceId` or Supabase profiles table under the user's auth `id`. The cloud database has zero access to plain-text medical histories.

### C. Storage Resilience
*   **Storage Wrapper (`safeStorage`)**: To avoid fatal application crashes inside restricted sandbox iFrames (which block standard `localStorage` with a `SecurityError`), all reads/writes must utilize a silent try/catch block with fallback memory caches.

---

## 6. Non-Functional Requirements (AAA Standards)

### A. Performance & Offline Capability
*   **Bundle Optimization**: Lazy-load routing screens. Zero external CDN dependencies for UI assets (such as Lottie animations); use clean, responsive inline SVGs with Framer Motion coordinates for background graphics.
*   **Graceful Degenerative State**: If network connectivity fails, the app must fall back seamlessly to cached local states, allowing offline viewing of the Codex and saved recipes.

### B. Accessibility & Compliance
*   **WCAG 2.1 AA Checklist**:
    *   Minimum contrast ratio of $4.5:1$ for all body copy.
    *   Screen readers readable landmarks and aria-labels on all navigation icons.
    *   Touch targets for buttons, inputs, and tab items must be at least `48px` high and wide.
*   **Medical & Legal Regulatory Compliance**:
    *   A high-visibility, dismissible, persistent **Medical Disclaimer Overlay** must be presented during initial onboarding.
    *   Clear, prominent copy explaining that ScanHerb is an informational system and not a substitute for clinical medical advice.

---

## 7. Build, Deployment & Quality Checklist

1.  **Dev Command**: `tsx server.ts` (full-stack Express/Vite asset integration).
2.  **Build Command**: `vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs` (generates an optimized standalone Node runtime build inside `dist/`).
3.  **Start Command**: `node dist/server.cjs` (to deploy flawlessly on serverless containers).
4.  **No Mock Policy**: Stub implementations, silent buttons, and inactive forms are strictly banned. Every single button click must execute a state transition, render a toast, or perform a valid data transaction.
