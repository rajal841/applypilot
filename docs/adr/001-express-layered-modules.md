# ADR-001: Express with layered feature modules

**Status:** Accepted · **Date:** 2026-12-07

## Context

ApplyPilot needs an HTTP API. Express gives no structure by default.

## Decision

Use Express 5 with feature modules (modules/jobs, modules/auth, …).
Each module has layers: routes → controller → service → repository.
Cross-cutting concerns (request IDs, logging, errors) live in middleware.
Config is validated with Zod at startup.

## Alternatives considered

- **NestJS:** structure built in, but heavy, with more magic to learn in one month.
- **Fastify:** faster, but Express is more common in job postings.

## Consequences

- Services can be tested without HTTP; each file has one job.
- Every error leaves the API in one consistent format.
  − More files than a single-file app; the structure must be kept by discipline.
