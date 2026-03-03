import dotenv from "dotenv";
import app from "./app";
import pool, { connectDB } from "./db";

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET;

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // 1. Verify Database Connection first
    await connectDB();

    // 2. Start the Express Server
    const server = app.listen(PORT, () => {
      console.log(`Server is listening at PORT ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

    // 3. Handle Graceful Shutdown (Very important for Postgres!)
    // If the process is killed, we want to close the DB pool properly.
    process.on("SIGTERM", () => {
      console.log("SIGTERM received. Shutting down gracefully...");
      server.close(async () => {
        await pool.end(); // Closes all connections in the Postgres pool
        console.log("Process terminated.");
      });
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

export default startServer;
