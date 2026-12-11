import type { Job } from "@applypilot/db";
import type { CreateJobInput, UpdateJobInput, ListJobsQuery, Paginated } from "@applypilot/shared";
import { AppError } from "../../lib/app-error.js";
import { jobsRepository } from "./jobs.repository.js";

export const jobsService = {
  async list(userId: string, query: ListJobsQuery): Promise<Paginated<Job>> {
    const rows = await jobsRepository.list(userId, query);
    const hasMore = rows.length > query.limit;
    const items = hasMore ? rows.slice(0, query.limit) : rows;
    return {
      items,
      nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    };
  },

  async get(userId: string, id: string): Promise<Job> {
    const job = await jobsRepository.findById(userId, id);
    if (!job) throw AppError.notFound("Job");
    return job;
  },

  create(userId: string, input: CreateJobInput): Promise<Job> {
    return jobsRepository.create(userId, input);
  },

  async update(userId: string, id: string, input: UpdateJobInput): Promise<Job> {
    await jobsService.get(userId, id); // throws 404 if missing or not yours
    return jobsRepository.update(id, input);
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await jobsRepository.delete(userId, id);
    if (deleted === 0) throw AppError.notFound("Job");
  },
};
