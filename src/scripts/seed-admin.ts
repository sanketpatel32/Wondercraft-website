import { z } from "zod";
import { hashPassword } from "../lib/auth";
import User from "../models/user";

export async function seedAdmin(rawEmail?: string, password?: string) {
  const email = z.email().parse(rawEmail?.trim().toLowerCase());
  if (!password || password.trim().length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error("The seed password needs at least 12 characters and at most 72 bytes.");
  }

  // Keep the existing login, status and timestamps intact on repeat runs.
  const now = new Date();
  const result = await User.updateOne(
    { role: "superadmin" },
    {
      $setOnInsert: {
        name: "Super Admin",
        email,
        password: await hashPassword(password),
        role: "superadmin",
        status: "active",
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true, timestamps: false }
  );
  return result.upsertedCount === 1;
}
