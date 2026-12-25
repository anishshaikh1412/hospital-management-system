import assert from "node:assert/strict";
import test from "node:test";

import express from "express";

import { escapeRegExp } from "../src/controllers/prescriptionController.js";
import {
  authenticate,
  authorize,
} from "../src/middleware/auth/authMiddleware.js";
import { getPrescriptionsQuerySchema } from "../src/middleware/validations/patientValidation.js";

test("prescriptions query validation accepts valid params and defaults", () => {
  const defaults = getPrescriptionsQuerySchema.parse({});
  assert.equal(defaults.page, 1);
  assert.equal(defaults.limit, 10);

  const custom = getPrescriptionsQuerySchema.parse({
    page: "2",
    limit: "25",
    search: "  paracetamol  ",
  });
  assert.equal(custom.page, 2);
  assert.equal(custom.limit, 25);
  assert.equal(custom.search, "paracetamol");
});

test("prescriptions query validation rejects invalid values", () => {
  assert.equal(
    getPrescriptionsQuerySchema.safeParse({ page: "0" }).success,
    false,
  );
  assert.equal(
    getPrescriptionsQuerySchema.safeParse({ limit: "101" }).success,
    false,
  );
  assert.equal(
    getPrescriptionsQuerySchema.safeParse({ extra: "bad" }).success,
    false,
  );
});

test("escapeRegExp neutralizes regex metacharacters", () => {
  assert.equal(escapeRegExp("para (500mg)+?"), "para \\(500mg\\)\\+\\?");
});

test("prescriptions route authorization allows pharmacist/admin/doctor only", async (t) => {
  const app = express();
  app.use((req, _res, next) => {
    req.cookies = {};
    next();
  });

  app.get("/anon", authenticate, (_req, res) => res.sendStatus(200));
  for (const role of ["pharmacist", "admin", "doctor", "receptionist"]) {
    app.get(
      `/${role}`,
      (req, _res, next) => {
        req.role = role;
        next();
      },
      authorize("pharmacist", "admin", "doctor"),
      (_req, res) => res.sendStatus(200),
    );
  }

  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve, reject) =>
    server.once("listening", resolve).once("error", reject),
  );

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  for (const [path, expected] of [
    ["/anon", 401],
    ["/receptionist", 403],
    ["/pharmacist", 200],
    ["/admin", 200],
    ["/doctor", 200],
  ]) {
    const response = await globalThis.fetch(`${baseUrl}${path}`);
    assert.equal(response.status, expected, path);
    await response.text();
  }
});
