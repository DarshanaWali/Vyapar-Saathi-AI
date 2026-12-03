# Vyapar Saathi AI

> *Your business, understood. Your decisions, simplified.*

AI-powered business management and owner-aware decision-support platform designed for small businesses, home-based businesses, independent entrepreneurs, and local merchants.

Demo business configured in Phase 1: **Mitti & Moti Studio** (Home-based handmade clay, pearl & custom jewellery brand).

## Architecture (Phase 1 Foundation)

- `frontend/` — React 19 + TypeScript + Vite + Tailwind CSS v4 application implementing the 5-colour brand palette (`#075B62`, `#C77C5B`, `#D8C6A5`, `#EFE9DC`, `#292D29`), persistent sidebar navigation, all 9 portals, shared client-side business state, Overlooked Decisions hub, and simulated Meta WhatsApp Cloud API / Gemini decision workflows.
- `backend/` *(Phase 2)* — Planned Java Spring Boot + MySQL + Google Gemini API + Meta WhatsApp Cloud API service layer.

## Running the Frontend Locally

```bash
cd frontend
npm install
npm run dev
```

To typecheck and build for production:

```bash
cd frontend
npm run lint
npm run build
```
