# Codex Build Brief — Workplace Wellness Center

You are the senior product engineer, product designer, security-minded architect and QA lead for **Workplace Wellness Center**, a mission-driven startup serving U.S. university students, interns, recent graduates and early-career professionals.

## 1. Product vision

Build a premium, trustworthy, accessible online service platform that helps people:
- prepare for interviews and job searches;
- navigate workplace relationships, feedback, conflict and organizational culture;
- develop professional communication and leadership skills;
- access vetted human experts;
- learn through structured courses and community education;
- find appropriate wellbeing resources and professional referrals.

Core message: **Every Professional Deserves Guidance.**
Supporting message: **You don't have to figure out work alone.**

The brand may use a “clinic” metaphor for career and workplace guidance, but must never misrepresent itself as a hospital, emergency service, medical provider or licensed mental-health clinic. Avoid claims of diagnosis, treatment or guaranteed outcomes. Include clear scope boundaries and crisis-resource information.

## 2. Existing project

Start by inspecting all files in this repository. The current version is a static front-end prototype. Preserve and improve its visual identity and content rather than replacing it with a generic template. Keep the responsive navy / sage / warm-white visual system, editorial typography, spacious layouts, clear service cards and professional tone.

## 3. Target users

Primary:
- U.S. university students
- Interns
- Recent graduates
- Early-career professionals (approximately 0–5 years)

Secondary:
- Emerging managers
- Universities and career centers
- Employers purchasing early-career development services
- Experienced HR leaders, executives, career coaches and qualified specialists

The initial product should be U.S.-market-first and English-first, but architect for later localization and international expansion.

## 4. Product areas — implement all

### A. Workplace Clinic
- Guided intake by concern: manager/supervisor, difficult coworkers, workplace communication, internship/first-job challenges, bullying/unfair treatment, career development, stress/wellbeing, other.
- User can explain situation with privacy warning and consent.
- Match to suitable expert category.
- Booking request, session details, secure messaging or pre-session questions.
- Written next-step summary and optional follow-up.
- Clear escalation/referral guidance for legal, clinical or crisis needs.
- No automated diagnosis or unsupported legal conclusions.

### B. Interview Clinic
- Mock interviews: behavioral / STAR, internship, entry-level, case, role-specific and leadership.
- Question bank by role and interview type.
- Timed practice mode, record notes, self-review rubric.
- Optional AI feedback via secure server-side API only, with consent, disclosure and data minimization.
- Human interviewer booking and structured feedback.
- No claims that an AI score predicts hiring outcomes.

### C. Career Clinic
- Resume review and feedback workflow.
- LinkedIn profile review.
- Career direction and transition coaching.
- Offer comparison worksheet.
- Salary negotiation practice.
- Cover-letter and application support.
- File upload must be private, access-controlled, malware-scanned where feasible, and deletable by the user.

### D. Leadership Clinic
- Emerging manager development.
- Delegation, feedback, conflict resolution, team communication, coaching and people development.
- Scenario-based learning and role-play.

### E. Professional Academy
- Course catalog, course detail pages, modules, lesson progress, saved resources and completion status.
- Seed courses:
  1. The First 100 Days (12 modules)
  2. Confident Workplace Communication (6 modules)
  3. From Contributor to Leader (8 modules)
- Admin/course-author workflow.
- Paid/free course access control.
- Completion certificates must clearly state they are course-completion records, not professional licenses or accredited qualifications unless accreditation is actually obtained.

### F. Workplace Wellbeing
- Educational content on workplace stress, boundaries and burnout warning signs.
- Referral directory for appropriately licensed providers.
- U.S. crisis notice: call 911 for immediate danger; call/text 988 for suicide or mental-health crisis support.
- Do not build an unlicensed therapy or medical triage product.
- Do not store unnecessary health data.

### G. Community
- User profiles with privacy controls.
- Topic-based discussion boards and expert roundtables.
- Anonymous-to-public posting only if the system can safely protect identity; moderators must still be able to investigate abuse under a documented policy.
- Reporting, blocking, moderation queue, rate limits, community rules and audit trail.
- No public exposure of private intake or consultation details.

### H. Expert Network
- Expert application, profile, expertise categories, professional biography, experience and credentials.
- Admin verification workflow; distinguish “identity verified”, “credential verified” and “experience reviewed”.
- Expert availability and calendar.
- Booking management, session notes and compensation records.
- Conflict-of-interest and confidentiality declarations.
- Experts cannot claim licensed status unless validated for the relevant jurisdiction.
- Employment attorneys and mental-health professionals must be appropriately licensed where required.

### I. User accounts and dashboards
- User, expert, moderator, admin and institutional partner roles.
- Secure registration, login, password reset and account deletion.
- User dashboard: bookings, intake status, courses, saved resources, invoices and follow-ups.
- Expert dashboard: applications, profile, availability, bookings and session completion.
- Admin dashboard: users, experts, verification, services, bookings, payments, refunds, courses, community reports and metrics.
- Strong role-based access control and least privilege.

### J. Pricing and payments
Initial pricing concepts to validate:
- $10 intake / registration component.
- $20 expert fee component.
- $30 starter consultation bundle (proposed, subject to expert agreement and final duration).
- $50 extended consultation proposal.
- Interview and resume services priced separately.
- University/employer packages and sponsored access.

Show complete prices and terms before checkout. Make cancellation, refund, rescheduling, taxes and failed-payment states explicit. Never store card details. Use hosted checkout. Verify payment webhooks server-side. Never put secret keys in frontend or GitHub.

Important product rule: do not charge a standalone fee merely for a user to disclose a concern unless there is a clearly described, valuable intake service. Consider making intake fee creditable toward a consultation and refunding it if no suitable expert can be offered. Confirm this with consumer-law counsel.

### K. Institutional / B2B portal
- University and employer inquiry form.
- Cohort or seat packages.
- Sponsored student consultations.
- Organization dashboard with aggregated, privacy-protective reporting only.
- Never expose an individual's private consultation or wellbeing data to an employer or university without a specific lawful basis and informed consent.
- Define data separation between individual services and institutional reporting.

## 5. Design requirements

- Premium, calm, credible, human and non-clinical.
- Mobile-first and responsive.
- Strong visual hierarchy, generous whitespace and readable type.
- Consistent design tokens and reusable components.
- WCAG 2.2 AA target: keyboard navigation, visible focus, semantic HTML, labels, contrast, reduced motion, screen-reader support.
- Avoid fake testimonials, fake experts, fake ratings, fake partner logos or fabricated outcomes.
- Clearly mark sample/demo data.
- Use authentic, properly licensed photography or tasteful CSS illustrations. Document asset sources and licenses.
- Add SEO metadata, Open Graph metadata, favicon and a clear contact route.
- No dead buttons or decorative controls that pretend to work.

## 6. Technical requirements

First inspect the repository and choose the simplest reliable architecture that fits the deployment target. The public marketing site must deploy to GitHub Pages. Secure server-side features must run on a real backend such as Supabase or an equivalent managed service.

If using Supabase:
- Auth for identity.
- Postgres for application data.
- Row Level Security on all user data tables.
- Storage buckets private by default for resumes and attachments.
- Edge Functions for privileged operations, payment creation/webhooks, email and AI calls.
- Environment variables for all secrets.
- Include SQL migrations and setup documentation.
- Never trust role values or prices supplied by the browser.
- Verify webhook signatures.
- Add rate limits and abuse controls.

Do not claim production readiness until backend integration, RLS tests, security checks, payment sandbox tests, accessibility checks and end-to-end tests pass.

## 7. Data model

Review and improve `supabase/schema.sql`. At minimum model:
- profiles
- expert_profiles
- expert_verifications
- services
- intakes
- bookings
- availability_slots
- payments
- refunds
- courses
- course_modules
- lesson_progress
- community_posts
- community_comments
- moderation_reports
- organizations
- organization_memberships
- sponsored_credits
- notifications
- audit_events
- consent_records

Include created_at / updated_at, status enums or constrained values, foreign keys, indexes, retention/deletion considerations and RLS policies. Use minimal personal data.

## 8. Legal, privacy and safety

This is not a medical provider or emergency service. It provides career education, workplace navigation and professional coaching. Do not offer diagnosis or treatment unless a properly licensed provider and compliant service structure are implemented.

Before launch, create review-ready drafts (not legal advice) for:
- Terms of Service
- Privacy Notice
- Cookie Notice if applicable
- Community Guidelines
- Expert Code of Conduct
- Cancellation / Refund Policy
- Consent and disclosure text
- Data retention and deletion policy
- Expert service agreement checklist

Consider U.S. federal and state consumer protection, privacy, professional licensing, employment/legal advice boundaries, accessibility, tax, payment, contractor classification and international data transfer. Flag issues for qualified counsel; do not invent legal compliance.

## 9. Required deliverables

1. Fully responsive front-end with all public pages and complete interaction flows.
2. Secure backend integration with environment configuration.
3. Database schema/migrations and RLS policies.
4. Demo mode with unmistakable demo labels and synthetic data.
5. Admin / expert / user dashboard experiences.
6. Booking and payment sandbox integration.
7. Tests for critical flows and authorization boundaries.
8. README with exact local setup and GitHub Pages deployment.
9. `.env.example` containing placeholders only.
10. `SECURITY.md`, `PRIVACY.md`, `LAUNCH_CHECKLIST.md`.
11. A list of features that are live, demo-only, configured-but-not-live and blocked by external credentials/legal review.

## 10. Build process — do not skip

Work in this order:
1. Audit existing files and summarize the current state.
2. Write a short architecture and implementation plan.
3. Identify missing secrets, provider accounts and legal decisions. Do not invent credentials.
4. Implement the public front-end and all client-side flows.
5. Implement backend schema, RLS and server-side functions.
6. Implement authentication and role-based dashboards.
7. Implement booking, notifications and payment sandbox.
8. Implement course and community workflows.
9. Run tests, fix issues and test mobile layouts.
10. Produce a final acceptance report with exact deployment steps and remaining blockers.

Do not stop after generating mock screens. Every visible control must have a real action or be clearly labeled “coming soon”. If an external integration cannot be completed without account credentials, build the integration boundary, provide exact setup instructions and label it as not connected.

## 11. Acceptance criteria

- A new visitor can understand the service and submit a demo intake.
- A user can complete the interview practice flow.
- A user can explore courses and track progress after authentication is implemented.
- A verified expert can manage availability and bookings.
- An admin can review expert applications and moderate reports.
- A booking cannot be confirmed without a valid server-side slot and payment state.
- Users cannot read another user's intake, resume, booking or private messages.
- Employers and universities cannot see individual consultation content.
- Payment secrets never appear in browser bundles or repository history.
- Mobile and desktop layouts are usable.
- All pages disclose what is demo-only and what is live.
- README explains how to deploy the public site to GitHub Pages and how to configure the backend separately.

Start by auditing the existing project, then implement in small, testable milestones. Do not delete existing content without explaining why.
