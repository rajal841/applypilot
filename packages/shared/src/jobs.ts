import { z } from "zod";

export const JobSourceSchema = z.enum([
  "linkedin",
  "indeed",
  "company_site",
  "referral",
  "recruiter",
  "other",
]);

// The fields a user can send. Shared by "create" and "update".
const JobFields = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  company: z.string().trim().min(1, "Company is required").max(200),
  location: z.string().trim().max(200).optional(),
  url: z.url("Must be a valid URL").optional(),
  description: z.string().max(20_000).optional(),
  salaryMin: z.number().int().nonnegative().optional(),
  salaryMax: z.number().int().nonnegative().optional(),
  currency: z.string().length(3).toUpperCase().optional(),
  source: JobSourceSchema.optional(),
  skills: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
});

// A rule across TWO fields: the minimum can't be above the maximum
const salaryRangeIsValid = (d: { salaryMin?: number; salaryMax?: number }) =>
  d.salaryMin === undefined || d.salaryMax === undefined || d.salaryMin <= d.salaryMax;

const salaryRangeError = {
  message: "salaryMin must be less than or equal to salaryMax",
  path: ["salaryMax"],
};

// Create: title and company are required (they're required in JobFields)
export const CreateJobSchema = JobFields.refine(salaryRangeIsValid, salaryRangeError);

// Update: every field optional (send only what changed)
export const UpdateJobSchema = JobFields.partial().refine(salaryRangeIsValid, salaryRangeError);

// The query string for the list: /jobs?limit=20&cursor=...&search=node
export const ListJobsQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(100).optional(),
});

// TypeScript types, generated FROM the schemas, so they can never drift apart
export type CreateJobInput = z.infer<typeof CreateJobSchema>;
export type UpdateJobInput = z.infer<typeof UpdateJobSchema>;
export type ListJobsQuery = z.infer<typeof ListJobsQuerySchema>;
