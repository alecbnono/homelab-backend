import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
  max: 20,
  idleTimeoutMillis: 2000,
});

export async function connectDB() {
  try {
    const client = await pool.connect();
    console.log("🐘 PostgreSQL Connected successfully");
    client.release(); // Return to pool
  } catch (err) {
    console.error("❌ Database connection error:", err);
    process.exit(1);
  }
}

export default pool;
