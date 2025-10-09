// db.js (backend)
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL); // must include sslmode=require
export { sql };

// usage in a route:
//app.get("/api/investors", async () => {
  // await sql`CREATE TABLE IF NOT EXISTS investors(id text primary key, name text)`;
  //const rows = await sql`SELECT id, name FROM investors ORDER BY name`;
  //return rows;
//});
