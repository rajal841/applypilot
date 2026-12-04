import pg from "pg";

process.loadEnvFile("../../.env"); // read DATABASE_URL from the root .env

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
const result = await client.query("select now() as now, version() as version");
console.log(result.rows[0]);
await client.end();
