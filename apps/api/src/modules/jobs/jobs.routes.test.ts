import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.js";
import { db } from "../../lib/db.js";
import { DEMO_EMAIL, createUser, resetDatabase, resetJobs } from "../../../test/helpers.js";

const app = createApp();
const validJob = { title: "Backend Engineer", company: "Acme" };

beforeAll(async () => {
  await resetDatabase();
  await createUser(DEMO_EMAIL);   // the user getCurrentUserId() acts as (until Day 8)
});

beforeEach(async () => {
  await resetJobs();              // every test starts with zero jobs
});

afterAll(async () => {
  await db.$disconnect();
});

describe("POST /api/v1/jobs", () => {
  it("creates a job and returns 201", async () => {
    const res = await request(app)
      .post("/api/v1/jobs")
      .send({ ...validJob, currency: "cad" });

    expect(res.status).toBe(201);
    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body.currency).toBe("CAD");
  });

  it("returns 422 with errors for each invalid field", async () => {
    const res = await request(app)
      .post("/api/v1/jobs")
      .send({ title: "   ", company: "Acme", url: "not-a-url" });

    expect(res.status).toBe(422);
    expect(res.body.errors).toHaveProperty("title");
    expect(res.body.errors).toHaveProperty("url");
  });

  it("returns 422 when salaryMin is above salaryMax", async () => {
    const res = await request(app)
      .post("/api/v1/jobs")
      .send({ ...validJob, salaryMin: 200000, salaryMax: 100000 });

    expect(res.status).toBe(422);
    expect(res.body.errors).toHaveProperty("salaryMax");
  });
});

describe("GET /api/v1/jobs", () => {
  it("pages through jobs with a cursor, without repeats", async () => {
    for (const title of ["A", "B", "C"]) {
      await request(app).post("/api/v1/jobs").send({ ...validJob, title });
    }

    const page1 = await request(app).get("/api/v1/jobs?limit=2");
    expect(page1.body.items).toHaveLength(2);
    expect(page1.body.nextCursor).toEqual(expect.any(String));

    const page2 = await request(app).get(`/api/v1/jobs?limit=2&cursor=${page1.body.nextCursor}`);
    expect(page2.body.items).toHaveLength(1);
    expect(page2.body.nextCursor).toBeNull();

    const ids = [...page1.body.items, ...page2.body.items].map((j: { id: string }) => j.id);
    expect(new Set(ids).size).toBe(3);   // 3 different jobs: nothing repeated or skipped
  });
});

describe("GET /api/v1/jobs/:id", () => {
  it("returns 422 for a malformed id", async () => {
    const res = await request(app).get("/api/v1/jobs/abc");
    expect(res.status).toBe(422);
  });

  it("returns 404 for another user's job", async () => {
    const other = await createUser("other@example.com");
    const theirJob = await db.job.create({ data: { ...validJob, userId: other.id } });

    const res = await request(app).get(`/api/v1/jobs/${theirJob.id}`);

    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/v1/jobs/:id", () => {
  it("changes only the fields sent", async () => {
    const created = await request(app).post("/api/v1/jobs").send({ ...validJob, location: "Remote" });

    const res = await request(app)
      .patch(`/api/v1/jobs/${created.body.id}`)
      .send({ location: "Toronto" });

    expect(res.status).toBe(200);
    expect(res.body.location).toBe("Toronto");
    expect(res.body.title).toBe(validJob.title);   // untouched
  });
});

describe("DELETE /api/v1/jobs/:id", () => {
  it("deletes the job, then GET returns 404", async () => {
    const created = await request(app).post("/api/v1/jobs").send(validJob);

    const del = await request(app).delete(`/api/v1/jobs/${created.body.id}`);
    expect(del.status).toBe(204);

    const get = await request(app).get(`/api/v1/jobs/${created.body.id}`);
    expect(get.status).toBe(404);
  });

  it("cannot delete another user's job", async () => {
    const other = await createUser("other@example.com");
    const theirJob = await db.job.create({ data: { ...validJob, userId: other.id } });

    const res = await request(app).delete(`/api/v1/jobs/${theirJob.id}`);

    expect(res.status).toBe(404);
    expect(await db.job.count({ where: { id: theirJob.id } })).toBe(1);   // still there!
  });
});