import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Job } from "@applypilot/db";
import { jobsRepository } from "./jobs.repository.js";
import { jobsService } from "./jobs.service.js";

// Replace the real repository with fakes. No database involved at all.
vi.mock("./jobs.repository.js", () => ({
  jobsRepository: {
    list: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

// A complete fake Job; only the id changes between them
function makeJob(id: string): Job {
  return {
    id,
    userId: "user-1",
    title: `Job ${id}`,
    company: "Acme",
    location: null,
    url: null,
    description: null,
    salaryMin: null,
    salaryMax: null,
    currency: null,
    source: "other",
    skills: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

beforeEach(() => {
  vi.resetAllMocks();   // every test starts with clean fakes
});

describe("jobsService.list", () => {
  it("returns a nextCursor when the repository found an extra row", async () => {
    // The repository was asked for limit + 1 = 3 rows, and found 3 → there IS a next page
    vi.mocked(jobsRepository.list).mockResolvedValue([makeJob("1"), makeJob("2"), makeJob("3")]);

    const page = await jobsService.list("user-1", { limit: 2 });

    expect(page.items.map((j) => j.id)).toEqual(["1", "2"]);  // the extra row is cut off
    expect(page.nextCursor).toBe("2");                         // bookmark = last item shown
  });

  it("returns nextCursor null on the last page", async () => {
    vi.mocked(jobsRepository.list).mockResolvedValue([makeJob("1")]);

    const page = await jobsService.list("user-1", { limit: 2 });

    expect(page.items).toHaveLength(1);
    expect(page.nextCursor).toBeNull();
  });
});

describe("jobsService.get", () => {
  it("throws a 404 when the job doesn't exist or isn't yours", async () => {
    vi.mocked(jobsRepository.findById).mockResolvedValue(null);

    await expect(jobsService.get("user-1", "missing")).rejects.toMatchObject({ status: 404 });
  });
});

describe("jobsService.remove", () => {
  it("throws a 404 when nothing was deleted", async () => {
    vi.mocked(jobsRepository.delete).mockResolvedValue(0);

    await expect(jobsService.remove("user-1", "missing")).rejects.toMatchObject({ status: 404 });
  });
});