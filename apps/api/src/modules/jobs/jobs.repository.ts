import { db } from "../../lib/db.js";
import type { CreateJobInput, UpdateJobInput, ListJobsQuery } from "@applypilot/shared";

export const jobsRepository = {
  // One page of jobs, newest first. Fetch ONE extra row to know if there's a next page.
  list(userId: string, { cursor, limit, search }: ListJobsQuery) {
    return db.job.findMany({
      where: {
        userId,
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { company: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
  },

  findById(userId: string, id: string) {
    return db.job.findFirst({ where: { id, userId } });
  },

  create(userId: string, data: CreateJobInput) {
    return db.job.create({ data: { ...data, userId } });
  },

  update(id: string, data: UpdateJobInput) {
    return db.job.update({ where: { id }, data });
  },

  // Returns how many rows were deleted: 0 means "not found or not yours"
  async delete(userId: string, id: string) {
    const result = await db.job.deleteMany({ where: { id, userId } });
    return result.count;
  },
};
