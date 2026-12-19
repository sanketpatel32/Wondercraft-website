import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { seedAdmin } from "./seed-admin";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Set MONGODB_URI before seeding.");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(uri);
  } catch {
    console.error("Database connection failed. Check MONGODB_URI and server availability.");
    process.exitCode = 1;
    return;
  }

  try {
    const created = await seedAdmin(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD);
    console.log(created ? "Superadmin created." : "A superadmin already exists. No changes made.");
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      console.error("The seed email is already in use.");
    } else {
      console.error("Setup failed. Check the seed email, password requirements and database write access.");
    }
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(() => {
  console.error("Setup could not finish. Check the database connection.");
  process.exitCode = 1;
});
