<p align="center">
  <img src="public/images/logo.svg" alt="SchemeScout Logo" width="76" height="76" />
</p>

<h1 align="center">SchemeScout</h1>

<p align="center">
  <strong>Discover Benefits. Simplify Eligibility. Empower Every Household.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-0F2942?style=for-the-badge&logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma_ORM-059669?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL + Prisma" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-0EA5E9?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vitest-Tested-10B981?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
</p>

<p align="center">
  <a href="https://schemescout.vercel.app">
    <img src="https://img.shields.io/badge/Live%20Demo-Visit%20SchemeScout-16A34A?style=for-the-badge&logo=vercel" alt="Live Demo" />
  </a>
</p>

<p align="center">
  <img src="public/images/banner.svg" alt="SchemeScout Banner" width="100%" />
</p>

> **Important Disclaimer:** SchemeScout is an **independent informational platform** and is **not** an official government portal. Every verified scheme links directly to its official government source, while illustrative records used for demonstration are explicitly marked as **Demo Scheme Records**.

---

## Table of Contents

- [🚀 Live Demo](#-live-demo)
- [Project Overview](#project-overview)
- [Real-World Problem Statement](#real-world-problem-statement)
- [Proposed Solution](#proposed-solution)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Architecture](#database-architecture)
- [Deterministic Eligibility Engine](#deterministic-eligibility-engine)
- [AI Integration & Human Review](#ai-integration--human-review)
- [Project Folder Structure](#project-folder-structure)
- [Installation & Local Setup](#installation--local-setup)
- [Testing & Verification](#testing--verification)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Developer Contact & Support](#developer-contact--support)
- [License](#license)

---

## 🚀 Live Demo

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20SchemeScout-16A34A?style=for-the-badge&logo=vercel)](https://schemescout.vercel.app)

- **Production URL:** [https://schemescout.vercel.app](https://schemescout.vercel.app)

SchemeScout is an AI-assisted government scheme discovery and household benefits management platform helping families, CSC operators, and NGO workers discover eligible welfare schemes via deterministic rules, identify missing documents, and track applications in English and Hindi.

> **Disclaimer:** SchemeScout is an **independent informational platform** and is **not** an official government portal.

---

## Project Overview

**SchemeScout** is an AI-assisted government scheme discovery and household benefits management platform built for individual households, Common Service Centre (CSC) operators, and NGO field workers.

It unifies household profiling, private document inventory tracking, a **100% deterministic JSONB rules engine**, application lifecycle tracking, bilingual English & Unicode Hindi support, and a human-reviewed AI assistant into one cohesive SaaS platform.

---

## Real-World Problem Statement

Millions of eligible households miss critical welfare programs due to:

1. **Fragmented Portals:** Central and state schemes span dozens of ministry websites with inconsistent formats.
2. **Opaque Eligibility Rules:** Citizens struggle to translate income caps, age limits, rural/urban classifications, and occupation criteria into clear answers.
3. **Missing Documents:** Families often discover missing certificates (e.g., Income, Caste, Domicile, UDID) only after starting an application.
4. **Lack of Multi-Household Tooling:** CSC operators and NGO workers need role-scoped workspaces to track document gaps and follow-ups across assigned families.

---

## Proposed Solution

SchemeScout addresses these gaps with strict separation between **deterministic rule computation** and **AI-assisted explanation**:

- **Structured Household & Member Profiles:** Capture state, district, PIN code, annual income, Rural/Urban status, BPL status, and per-member demographics.
- **Deterministic Rules Engine:** Evaluates versioned JSONB rules against every household and produces reproducible `ELIGIBLE`, `POTENTIALLY_ELIGIBLE_MISSING_DOCS`, or `NOT_ELIGIBLE` outcomes with criterion-by-criterion explanations in English and Hindi.
- **Private Document Inventory:** Tracks 10 core certificate categories with private authenticated storage and step-by-step guidance on where to obtain missing documents.
- **Human-in-the-Loop AI:** `SchemeScout Assistant` explains guidelines and eligibility in plain English/Hindi (with a built-in Demo Mode if no API key is configured), while AI-generated scheme drafts always enter `PENDING_REVIEW` until approved by an Admin.

---

## Key Features

- **Modern Public Portal & Scheme Directory:** Searchable catalog of 23+ Central & State schemes distinguishing `Verified Official Source` from `Demo Scheme Record`.
- **Secure Authentication & RBAC:** HTTP-only JWT sessions, `bcryptjs` hashing, password reset token workflow, rate limiting, and strict `USER` / `OPERATOR` / `ADMIN` isolation.
- **Household & Member Management:** Full CRUD for households and family members with automatic eligibility re-evaluation on every update.
- **Private Document Vault:** 10 certificate categories, availability flags, private file uploads outside `public/`, authenticated downloads, and missing-document guidance.
- **Data-Driven Citizen Dashboard:** KPI metrics, Recharts visualizations (eligibility breakdown & application pipeline), upcoming deadlines, and recent audit activity.
- **Application Lifecycle Tracker:** Track applications across 7 statuses (`Not Started` to `Approved`/`Rejected`) with portal reference numbers, dates, and next actions—without falsely claiming live govt API integration.
- **CSC Operator Workspace:** Scoped strictly to assigned/authorized households with family search, document gap inspection, follow-up tracking, and audit logs.
- **Admin Governance Console:** Create/edit schemes, generate AI rule drafts, approve/publish versioned rules, trigger household re-evaluation & `NEWLY_ELIGIBLE` alerts, and inspect audit logs.
- **Bilingual English & हिंदी UI + PWA Ready:** Instant language toggle persisted across sessions and `manifest.json` support.

---

## Application Screenshots

> Captured directly from the running Next.js production server (`http://localhost:3000`) seeded with PostgreSQL demo data.

### Landing Page & Scheme Directory
| Landing Page | Scheme Catalog |
| :---: | :---: |
| ![Landing Page](screenshots/landing.png) | ![Scheme Directory](screenshots/schemes.png) |

### Citizen Dashboard, Eligibility & Document Vault
| Data-Driven Dashboard (Recharts) | Deterministic Eligibility Explorer |
| :---: | :---: |
| ![Citizen Dashboard](screenshots/dashboard.png) | ![Eligibility Results](screenshots/eligibility.png) |

| Private Document Inventory | Contact & Developer Support |
| :---: | :---: |
| ![Document Inventory](screenshots/documents.png) | ![Contact and Support](screenshots/contact.png) |

### CSC Operator & Admin Governance Consoles
| CSC Operator Workspace | Admin Rule Review & Governance |
| :---: | :---: |
| ![Operator Workspace](screenshots/operator.png) | ![Admin Panel](screenshots/admin.png) |

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts, React Hook Form, PWA Manifest |
| **Backend & Validation** | Next.js Route Handlers (REST APIs), Zod Schemas, Sliding-Window Rate Limiting |
| **Database & ORM** | PostgreSQL, Prisma ORM v6 (JSONB eligibility rules, enums, relational integrity) |
| **Authentication & Security** | `jose` (HS256 HTTP-only JWT cookies), `bcryptjs`, Edge Middleware RBAC, Private File Storage |
| **AI & Background Jobs** | Server-side OpenAI / Gemini adapter with deterministic Demo Mode fallback, BullMQ / Redis adapter with in-process fallback, Email Outbox architecture |
| **Testing & Tooling** | Vitest, ESLint, TypeScript `tsc --noEmit` |

---

## System Architecture

```mermaid
flowchart LR
    U["Citizen / Operator / Admin"] --> MW["Next.js Edge Middleware (RBAC)"]
    MW --> UI["App Router Pages & Client Dashboards"]
    MW --> API["REST API Routes + Zod Validation"]
    API --> AUTH["Auth & Household RBAC Guard"]
    API --> ENG["Deterministic Eligibility Engine (TS)"]
    API --> AI["SchemeScout AI Service (OpenAI / Gemini / Demo)"]
    API --> VAULT["Private File Storage (Outside public/)"]
    API --> Q["Job Dispatcher (BullMQ/Redis or In-Process)"]
    ENG --> DB[("PostgreSQL + Prisma ORM")]
    Q --> DB
    Q --> MAIL["Email Outbox / Notification Service"]
```

---

## Database Architecture

Core Prisma models in [`prisma/schema.prisma`](prisma/schema.prisma):

- **`User`**: Credentials, `USER` / `OPERATOR` / `ADMIN` role, `preferredLanguage`, password reset token hash.
- **`Household` & `HouseholdMember`**: State, district, PIN, annual income range & numeric income, `RURAL`/`URBAN`, `socialCategory`, `isBpl`, operator assignment, follow-ups, and member demographics.
- **`DocumentItem`**: 10 `DocumentCategory` values, `DocumentStatus` (`AVAILABLE`/`MISSING`/`EXPIRED`/`PENDING`), and private `storageKey`.
- **`Scheme` & `SchemeRuleVersion`**: Bilingual metadata, `eligibilityRules` JSONB, `requiredDocuments`, `VERIFIED` vs `DEMO_RECORD`, `publicationStatus`, `version`, and immutable rule history.
- **`EligibilityEvaluation`**: Cached deterministic evaluation per `[householdId, schemeId]` with `criteriaBreakdown` JSONB and bilingual explanations.
- **`Application`**, **`Notification`**, **`AuditLog`**, **`EmailOutbox`**.

---

## Deterministic Eligibility Engine

Implemented in [`src/lib/eligibility/engine.ts`](src/lib/eligibility/engine.ts):

1. **Zero LLM Eligibility Decisions:** Eligibility is computed exclusively in pure TypeScript from versioned JSONB rules.
2. **Evaluated Criteria:**
   - **State / Level:** Central (`ALL`) vs. case-insensitive state match.
   - **Area Classification:** `RURAL` / `URBAN`.
   - **Social Category & BPL:** `GENERAL`, `OBC`, `SC`, `ST`, `EWS`, and `isBpl`.
   - **Income Rules:** Upper/lower annual income thresholds; flags missing income (`null`) as `POTENTIALLY_ELIGIBLE_MISSING_DOCS` when income confirmation is required.
   - **Member Criteria:** Inclusive `minAge`/`maxAge`, gender, occupation matching, employment status, student status, disability flag, maternal status, and marital status.
   - **Document Readiness:** Compares `requiredDocuments` against household documents with `status === "AVAILABLE"`.
3. **Explainable Outputs:** Every evaluation produces bilingual English and Hindi explanations plus a `criteriaBreakdown` array.

---

## AI Integration & Human Review

- **SchemeScout Assistant (`/api/ai/assistant`):** Server-side service supporting `OPENAI_API_KEY`, `GEMINI_API_KEY`, or an always-working **Demo Mode** fallback (`AI_PROVIDER="demo"`). Explains schemes, missing documents, and deterministic results in English or Hindi.
- **Human-Reviewed Rule Drafting (`/api/ai/draft-scheme`):** Admin-only endpoint that extracts candidate rule drafts from pasted guideline text and saves them strictly as `publicationStatus: "PENDING_REVIEW"` (`aiGeneratedDraft: true`). No AI draft can go live without explicit Admin review and approval.

---

## Project Folder Structure

```text
SchemeScout/
├── prisma/
│   ├── migrations/0001_init/migration.sql
│   ├── schema.prisma
│   └── seed.ts
├── public/
│   ├── images/
│   │   ├── logo.svg
│   │   └── banner.svg
│   └── manifest.json
├── screenshots/                # Real screenshots of the running application
├── scripts/
│   └── local-pg.ts             # Zero-install local PostgreSQL dev server (PGlite)
├── src/
│   ├── app/
│   │   ├── about/
│   │   ├── admin/
│   │   ├── api/                # REST APIs (auth, households, documents, schemes, ai, operator, admin)
│   │   ├── contact/
│   │   ├── dashboard/          # households, documents, eligibility, applications, assistant, notifications
│   │   ├── forgot-password/
│   │   ├── login/
│   │   ├── operator/
│   │   ├── register/
│   │   ├── reset-password/
│   │   └── schemes/
│   ├── components/             # Reusable UI primitives, layout shells, charts, forms
│   ├── config/site.ts          # Centralized site & developer branding configuration
│   ├── lib/
│   │   ├── ai/                 # Assistant & AI draft generator
│   │   ├── eligibility/        # Pure deterministic engine + persistence service
│   │   ├── i18n/               # English & Unicode Hindi translations
│   │   ├── auth.ts
│   │   ├── audit.ts
│   │   ├── db.ts
│   │   ├── email.ts
│   │   ├── queue.ts
│   │   ├── rate-limit.ts
│   │   ├── session-edge.ts
│   │   ├── storage.ts
│   │   └── validation.ts
│   └── middleware.ts
├── tests/
│   └── eligibility.test.ts     # Vitest unit tests for edge cases
├── .env.example
└── package.json
```

---

## Installation & Local Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/prashantkumardeveloper/schemescout.git
cd schemescout
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Key variables:
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Random secret (32+ chars) for signing JWT session cookies
- `NEXT_PUBLIC_APP_URL` — Base URL (e.g., `http://localhost:3000`)
- `AI_PROVIDER` — `"demo"` (default fallback), `"openai"`, or `"gemini"`
- `OPENAI_API_KEY` / `GEMINI_API_KEY` — Optional server-side LLM API keys
- `REDIS_URL` — Optional Redis URL for BullMQ worker queue (falls back to in-process execution if omitted)
- `EMAIL_PROVIDER` / `RESEND_API_KEY` — Optional email transport (logs to `EmailOutbox` DB table if omitted)
- `UPLOAD_STORAGE_DIR` — Private upload folder outside `public/` (default `./uploads`)

### 3. Database Setup (External PostgreSQL OR Built-in Local PostgreSQL)

**Option A — External PostgreSQL (Production / Docker / Cloud):**

```bash
npx prisma migrate deploy
npm run db:seed
```

**Option B — Built-in Zero-Install Local PostgreSQL (powered by PGlite):**

1. Set `DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54329/schemescout?schema=public&sslmode=disable&pgbouncer=true&connection_limit=1"` in `.env`.
2. In terminal 1, start the local PostgreSQL server:
   ```bash
   npm run db:local-pg
   ```
3. In terminal 2, push schema and seed:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

### 4. Run Local Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). Local seed accounts are defined in [`prisma/seed.ts`](prisma/seed.ts) for development testing.

---

## Production Deployment (GitHub → Vercel)

SchemeScout is connected to **Vercel** via automatic GitHub CI/CD on the `main` branch:

1. **GitHub Integration:** Every push to `main` on `prashantkumardeveloper/schemescout` triggers a production build (`prisma generate && next build`) on Vercel.
2. **Managed PostgreSQL:** Backed by **Neon PostgreSQL** with Prisma migrations (`npx prisma migrate deploy`).
3. **Private Document Storage:** Production uploads use **Vercel Blob (`access: "private"`)** via `BLOB_READ_WRITE_TOKEN` and are served exclusively through authenticated RBAC downloads (`/api/documents/[id]/download`).
4. **Environment Configuration:** Production secrets (`DATABASE_URL`, `AUTH_SECRET`, `BLOB_READ_WRITE_TOKEN`, etc.) are managed in Vercel Project Settings and never committed to Git.

---

## Testing & Verification

```bash
# TypeScript strict check
npm run typecheck

# ESLint check
npm run lint

# Deterministic Eligibility Engine unit tests (8 edge-case tests)
npm test

# Production build check
npm run build
```

---

## Security Considerations

- **Server-Side Authorization:** Every API route enforces `requireAuth()` and `authorizeHouseholdAccess()` so citizens can only access their own households and operators can only access households explicitly assigned to them.
- **Private Document Storage:** Uploaded files are validated by MIME type and size, assigned random UUID storage keys outside `public/`, and served exclusively through `/api/documents/[id]/download`.
- **Secrets Hygiene:** `.env`, `/uploads/`, and `/.pgdata/` are excluded in `.gitignore`. No API keys or database credentials are committed or exposed to client bundles.
- **Rate Limiting & Audit Logging:** Sensitive endpoints (login, register, forgot-password, file upload, AI assistant) apply sliding-window rate limits and record structured `AuditLog` events.

---

## Future Improvements

- Direct DigiLocker / state e-District API integrations (once authorized credentials are provisioned)
- Multi-worker BullMQ background runner for large-scale batch scheme re-evaluations
- Web Push VAPID notifications and scheduled deadline reminder workers
- Regional language expansion beyond English and Hindi

---

## Developer Contact & Support

Developed with ❤️ by **Prashant Kumar**

- **Developer:** Prashant Kumar
- **Email:** [developer.prashant.kumar@gmail.com](mailto:developer.prashant.kumar@gmail.com)
- **Mobile:** [+91 8102985206](tel:+918102985206)
- **GitHub:** [https://github.com/prashantkumardeveloper/schemescout](https://github.com/prashantkumardeveloper/schemescout)

---

## License

This project is licensed under the [MIT License](LICENSE).
