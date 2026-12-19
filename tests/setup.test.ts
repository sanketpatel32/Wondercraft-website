import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { comparePassword, signJWT, verifyJWT } from "../src/lib/auth";
import User from "../src/models/user";
import { POST } from "../src/app/api/auth/login/route";
import { POST as submitForm } from "../src/app/api/forms/[id]/submit/route";
import { proxy } from "../src/proxy";
import { seedAdmin } from "../src/scripts/seed-admin";

const profile = { id: "1", email: "admin@example.com", role: "admin" };

test("setup only supplies fields for insertion and never resets existing accounts", async (t) => {
  const password = randomUUID();
  let calls = 0;
  t.mock.method(User, "updateOne", async (filter: object, update: object, options: object) => {
    assert.deepEqual(filter, { role: "superadmin" });
    assert.deepEqual(options, { upsert: true, timestamps: false });
    assert.deepEqual(Object.keys(update), ["$setOnInsert"]);
    const { $setOnInsert: fields } = update as { $setOnInsert: Record<string, string> };
    assert.equal(fields.email, profile.email);
    assert.equal(fields.role, "superadmin");
    assert.ok(await comparePassword(password, fields.password));
    return { upsertedCount: calls++ === 0 ? 1 : 0 };
  });
  await assert.rejects(seedAdmin("invalid", password));
  await assert.rejects(seedAdmin(profile.email, "short"));
  assert.equal(calls, 0);
  assert.equal(await seedAdmin(" ADMIN@example.com ", password), true);
  assert.equal(await seedAdmin(profile.email, password), false);
});

test("session signing and dashboard navigation use the same private key", async () => {
  const original = process.env.JWT_SECRET;
  const visit = (path: string, token: string) =>
    proxy(new NextRequest("https://app.example" + path, { headers: { cookie: "token=" + token } }));
  try {
    process.env.JWT_SECRET = randomUUID();
    const token = await signJWT(profile);
    assert.equal((await verifyJWT(token))?.email, profile.email);
    assert.equal((await visit("/dashboard/admins", token)).headers.get("location"),
      "https://app.example/dashboard");
    const superadmin = await signJWT({ ...profile, role: "superadmin" });
    assert.equal((await visit("/dashboard/admins", superadmin)).status, 200);
    delete process.env.JWT_SECRET;
    await assert.rejects(signJWT(profile), /JWT_SECRET/);
    assert.equal(await verifyJWT(token), null);
    assert.equal((await visit("/dashboard", token)).headers.get("location"),
      "https://app.example/login");
    const login = await visit("/login", token);
    assert.equal(login.status, 200);
    assert.equal(login.cookies.get("token")?.value, "");
  } finally {
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
  }
});

test("login rejects malformed input before opening a database connection", async () => {
  for (const body of ["{", "null", '{"email":1,"password":"example"}', '{"email":"x","password":1}']) {
    const response = await POST(new Request("https://app.example/api/auth/login", { method: "POST", body }));
    assert.equal(response.status, 400);
  }
});

test("form submissions keep database failures out of public responses", async (t) => {
  const connect = t.mock.method(mongoose, "connect", async () => {
    throw new Error("internal database details");
  });
  const response = await submitForm(
    new Request("https://app.example/api/forms/example/submit", {
      method: "POST",
      body: JSON.stringify({ answers: {} }),
    }),
    { params: Promise.resolve({ id: "example" }) }
  );
  assert.equal(connect.mock.callCount(), 1);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: "Server Error" });
});
