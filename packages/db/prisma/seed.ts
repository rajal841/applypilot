import { config as loadEnv } from "dotenv";
import { createPrismaClient } from "../src/index.js";
import type { ApplicationStatus, JobSource } from "../src/index.js";

loadEnv({ path: "../../.env" });

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const db = createPrismaClient(url);

const DEMO_EMAIL = "demo@applypilot.dev";

interface SeedJob {
  title: string;
  company: string;
  location: string;
  source: JobSource;
  skills: string[];
  status: ApplicationStatus;
}

const seedJobs: SeedJob[] = [
  {
    title: "Senior Backend Engineer",
    company: "Northwind",
    location: "Remote",
    source: "linkedin",
    skills: ["Node.js", "PostgreSQL", "AWS"],
    status: "interview",
  },
  {
    title: "Staff Software Engineer",
    company: "Globex",
    location: "Toronto",
    source: "referral",
    skills: ["TypeScript", "Kafka"],
    status: "offer",
  },
  {
    title: "Full Stack Developer",
    company: "Initech",
    location: "Remote",
    source: "indeed",
    skills: ["React", "Node.js"],
    status: "applied",
  },
  {
    title: "Platform Engineer",
    company: "Umbrella",
    location: "Winnipeg",
    source: "company_site",
    skills: ["Kubernetes", "Go"],
    status: "rejected",
  },
  {
    title: "Senior PHP Developer",
    company: "Hooli",
    location: "Remote",
    source: "recruiter",
    skills: ["PHP", "Laravel", "MySQL"],
    status: "applied",
  },
  {
    title: "Backend Engineer, Payments",
    company: "Stark Industries",
    location: "Calgary",
    source: "linkedin",
    skills: ["Node.js", "Stripe"],
    status: "interview",
  },
  {
    title: "API Engineer",
    company: "Wayne Enterprises",
    location: "Remote",
    source: "linkedin",
    skills: ["REST", "OpenAPI"],
    status: "saved",
  },
  {
    title: "Senior TypeScript Engineer",
    company: "Acme",
    location: "Vancouver",
    source: "company_site",
    skills: ["TypeScript", "React"],
    status: "applied",
  },
  {
    title: "Software Engineer II",
    company: "Cyberdyne",
    location: "Remote",
    source: "indeed",
    skills: ["Java", "SQL"],
    status: "rejected",
  },
  {
    title: "Lead Developer",
    company: "Soylent",
    location: "Ottawa",
    source: "referral",
    skills: ["Node.js", "Leadership"],
    status: "saved",
  },
  {
    title: "Senior Data Engineer",
    company: "Tyrell",
    location: "Remote",
    source: "linkedin",
    skills: ["Python", "PostgreSQL"],
    status: "applied",
  },
  {
    title: "Backend Developer",
    company: "Massive Dynamic",
    location: "Montreal",
    source: "other",
    skills: ["Node.js", "Redis"],
    status: "interview",
  },
  {
    title: "Integration Engineer",
    company: "Vandelay",
    location: "Remote",
    source: "recruiter",
    skills: ["APIs", "Webhooks"],
    status: "saved",
  },
  {
    title: "Senior Software Engineer",
    company: "Oscorp",
    location: "Toronto",
    source: "linkedin",
    skills: ["TypeScript", "AWS"],
    status: "applied",
  },
  {
    title: "Backend Engineer",
    company: "Gringotts",
    location: "Remote",
    source: "company_site",
    skills: ["Node.js", "PostgreSQL"],
    status: "saved",
  },
];

// The stages each final status passed through (after "saved")
const paths: Record<ApplicationStatus, ApplicationStatus[]> = {
  saved: [],
  applied: ["applied"],
  interview: ["applied", "interview"],
  offer: ["applied", "interview", "offer"],
  rejected: ["applied", "rejected"],
  withdrawn: ["applied", "withdrawn"],
};

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

async function main() {
  // Idempotent: delete the old demo user first. CASCADE removes everything they owned.
  await db.user.deleteMany({ where: { email: DEMO_EMAIL } });

  const user = await db.user.create({
    data: {
      email: DEMO_EMAIL,
      passwordHash: "not-a-real-hash-until-day-8",
      name: "Demo User",
      timezone: "America/Winnipeg",
    },
  });

  for (const [i, job] of seedJobs.entries()) {
    const base = 40 - i * 2; // spread jobs over the last 40 days
    const steps = paths[job.status];

    await db.job.create({
      data: {
        userId: user.id,
        title: job.title,
        company: job.company,
        location: job.location,
        source: job.source,
        skills: job.skills,
        createdAt: daysAgo(base),
        applications: {
          create: {
            userId: user.id,
            status: job.status,
            appliedAt: steps.length > 0 ? daysAgo(base - 2) : null,
            createdAt: daysAgo(base),
            events: {
              create: steps.map((toStatus, k) => ({
                fromStatus: k === 0 ? "saved" : steps[k - 1],
                toStatus,
                createdAt: daysAgo(base - 2 - k * 3),
              })),
            },
          },
        },
      },
    });
  }

  // Prove it worked: count applications per status (SQL GROUP BY, via Prisma)
  const byStatus = await db.application.groupBy({ by: ["status"], _count: true });
  console.log(`Seeded ${seedJobs.length} jobs for ${DEMO_EMAIL}:`);
  console.table(byStatus.map((row) => ({ status: row.status, count: row._count })));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
