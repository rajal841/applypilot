# ApplyPilot

**An AI-powered job-search copilot.** Track every application in one place, see how well your resume matches each job, generate tailored cover letters, and never forget a follow-up.

> 🚧 **Status: in active development.** I'm building this in public over 30 days, from November 30 to December 29, 2026. Follow along in the commit history.

---

## The problem

Job seekers juggle dozens of applications across spreadsheets, bookmarks and email threads. They lose track of where each one stands, forget to follow up, and spend hours rewriting the same cover letter.

## What ApplyPilot does

- **Pipeline board:** drag applications through stages (Saved → Applied → Interview → Offer) with notes, contacts and full history.
- **One-click job import:** paste a job description and AI pulls out the title, company, salary and required skills.
- **Resume match score:** see how well your resume fits each job, which skills match, and what's missing.
- **Tailored cover letters:** generated for each job and streamed live as they're written.
- **Smart reminders:** email nudges to follow up when an application goes quiet.
- **Search analytics:** conversion funnel, response rate by source, and weekly activity.

## Tech stack

| Layer            | Technology                                                                   |
| ---------------- | ---------------------------------------------------------------------------- |
| Frontend         | React, TypeScript, Vite, TanStack Query, React Hook Form, Tailwind CSS       |
| Backend          | Node.js, TypeScript, Express                                                 |
| Database         | PostgreSQL with Prisma                                                       |
| Queues and cache | Redis, BullMQ                                                                |
| AI               | LLM API with structured output, streaming, caching and per-user usage limits |
| Validation       | Zod, shared between frontend and backend                                     |
| Testing          | Vitest, Supertest, Playwright                                                |
| DevOps           | Docker, GitHub Actions CI                                                    |

## Architecture highlights

- **Monorepo** (pnpm workspaces) with shared types and validation between the API, worker and web app.
- **Layered API** (routes → controllers → services → repositories) organised into feature modules.
- **Background worker** for slow work (resume parsing, AI scoring, reminders) with retries and exponential backoff.
- **Secure auth:** argon2 password hashing, short-lived JWT access tokens, and rotating refresh tokens in httpOnly cookies with reuse detection.
- **Production-minded AI:** responses validated against schemas, results cached by input hash, idempotency keys, prompt-injection defences, and cost tracking.
- **Observability:** structured logs with request IDs traced from the API into background jobs, plus health and readiness checks.

Design decisions are recorded as ADRs in [`docs/adr`](docs/adr).

## Build roadmap

- [ ] **Week 1:** TypeScript and Node foundations, monorepo, Docker, database schema, Jobs API, tests
- [ ] **Week 2:** authentication, authorization, security hardening, React frontend
- [ ] **Week 3:** Kanban board, resume uploads, background jobs, AI extraction, match scoring, streaming
- [ ] **Week 4:** reminders, analytics, testing, observability, CI/CD, deployment, launch

## Running locally

_Setup instructions will be added as the project takes shape (Week 1)._

## License

MIT
