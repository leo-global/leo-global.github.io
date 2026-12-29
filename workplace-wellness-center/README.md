# Workplace Wellness Center — GitHub Starter

A polished, responsive front-end prototype for a mission-driven professional support platform.

## What is included

- Brand-led landing page and responsive navigation
- Six service areas: Workplace Clinic, Interview Clinic, Career Clinic, Leadership Clinic, Professional Academy, Workplace Wellbeing
- Guided two-step intake flow
- Demo expert-network and expert-application flows
- Interview practice questions and a basic STAR self-check
- Course previews and lesson outlines
- Community interest form
- Proposed $10 intake / $20 expert fee / $30 starter package pricing
- Wellbeing and crisis-resource boundary statement
- Privacy and terms starter pages
- Supabase database schema starter
- Codex implementation brief

## Run locally

Open `index.html` in a browser, or run a local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a new GitHub repository, for example `workplace-wellness-center`.
2. Upload the contents of this folder to the repository root (not the ZIP itself).
3. In GitHub, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site.

## Important: prototype vs production

This is a front-end prototype. Intake records are stored only in the visitor's browser `localStorage` and are not sent to a secure server. The expert profiles are categories, not real people. The interview self-check is a simple local checklist, not an AI evaluation. No real payments, bookings, accounts, video sessions, expert vetting, community moderation, email notifications or secure data processing are active.

**Do not use this prototype to collect real sensitive personal, employment, health or legal information. Do not accept real payments based on the demo interface.**

Before public commercial launch, implement and test:
- Secure authentication and role-based authorization
- Database, row-level security and privacy controls
- Verified expert onboarding, credential checks and service agreements
- Booking calendar, time zones, cancellations and refunds
- Payment processor integration and webhook verification
- Video meeting integration
- Secure file upload and resume handling
- Moderated community, reporting and blocking
- Email notifications and audit logs
- Accessibility, security, backups and incident response
- Legal review for consumer protection, privacy, professional licensing, employment/legal advice boundaries, tax and cross-border operations

## Suggested production architecture

- Frontend: this static website, or migrate to a supported framework if Codex determines it is warranted.
- Backend: Supabase (Auth, Postgres, Storage, Edge Functions) or an equivalent managed backend.
- Payments: Stripe or another processor available to the actual operating entity and country. Never expose secret keys in frontend code.
- Scheduling/video: integrate a booking provider and a video provider only after confirming terms and privacy requirements.
- AI: optional server-side assistant for practice feedback, with explicit consent and clear limitations. Never send private resumes or sensitive user narratives to an AI provider without informed consent and suitable data controls.

See `CODEX_PROMPT.md` for the detailed build brief and `supabase/schema.sql` for an initial database design.
