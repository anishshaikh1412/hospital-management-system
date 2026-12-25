import assert from "node:assert/strict";
import test from "node:test";

import express from "express";

import {
  buildEmptyBuckets,
  fillSeriesBuckets,
  resolveGraphRange,
} from "../src/controllers/adminGraphController.js";
import {
  authenticate,
  authorize,
} from "../src/middleware/auth/authMiddleware.js";
import {
  adminGraphQuerySchema,
  adminInventoryGraphQuerySchema,
} from "../src/middleware/validations/adminValidation.js";
import { validateQuery } from "../src/middleware/validations/zodValidator.js";

test("admin graph query validation accepts valid year and date ranges", () => {
  assert.equal(adminGraphQuerySchema.safeParse({}).success, true);
  assert.equal(adminGraphQuerySchema.safeParse({ year: "2026" }).success, true);
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2026-01-01",
      endDate: "2026-01-07",
    }).success,
    true,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2024-02-29",
      endDate: "2024-02-29",
    }).success,
    true,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2024-01-01",
      endDate: "2024-12-31",
    }).success,
    true,
  );

  const inventoryParsed = adminInventoryGraphQuerySchema.parse({
    year: "2026",
  });
  assert.equal(inventoryParsed.year, 2026);
  assert.equal(inventoryParsed.threshold, 10);
  assert.equal(
    adminInventoryGraphQuerySchema.safeParse({ threshold: "0" }).success,
    true,
  );
  assert.equal(
    adminInventoryGraphQuerySchema.safeParse({ threshold: "10000" }).success,
    true,
  );
});

test("admin graph query validation rejects invalid or unbounded queries", () => {
  assert.equal(
    adminGraphQuerySchema.safeParse({ year: "1999" }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({ year: "2101" }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({ startDate: "2026-01-01" }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2026-02-10",
      endDate: "2026-02-01",
    }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2026-02-29",
      endDate: "2026-03-01",
    }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2026-02-30",
      endDate: "2026-03-01",
    }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2024-01-01",
      endDate: "2025-01-01",
    }).success,
    false,
  );
  assert.equal(adminGraphQuerySchema.safeParse({ extra: "1" }).success, false);
  assert.equal(
    adminInventoryGraphQuerySchema.safeParse({ threshold: "-1" }).success,
    false,
  );
  assert.equal(
    adminInventoryGraphQuerySchema.safeParse({ threshold: "10001" }).success,
    false,
  );
});

test("graph bucket helpers zero-fill empty, year, and range series in order", () => {
  const yearRange = resolveGraphRange({ year: 2026 });
  assert.equal(yearRange.mode, "year");
  const yearBuckets = buildEmptyBuckets(yearRange);
  assert.equal(yearBuckets.length, 12);
  assert.equal(yearBuckets[0].key, "2026-01");
  assert.equal(yearBuckets[11].key, "2026-12");

  const emptyYear = fillSeriesBuckets(yearBuckets, [], (row) => ({
    totalAmount: row?.totalAmount || 0,
    count: row?.count || 0,
  }));
  assert.equal(emptyYear.length, 12);
  assert.equal(
    emptyYear.every((item) => item.totalAmount === 0 && item.count === 0),
    true,
  );

  const filledYear = fillSeriesBuckets(
    yearBuckets,
    [{ _id: "2026-03", totalAmount: 500, count: 2 }],
    (row) => ({
      totalAmount: row?.totalAmount || 0,
      count: row?.count || 0,
    }),
  );
  assert.equal(filledYear[0].totalAmount, 0);
  assert.equal(filledYear[2].totalAmount, 500);
  assert.equal(filledYear[2].count, 2);

  const dayRange = resolveGraphRange({
    startDate: "2026-01-01",
    endDate: "2026-01-03",
  });
  assert.equal(dayRange.mode, "range");
  const dayBuckets = buildEmptyBuckets(dayRange);
  assert.deepEqual(
    dayBuckets.map((bucket) => bucket.key),
    ["2026-01-01", "2026-01-02", "2026-01-03"],
  );

  const patientsSeries = fillSeriesBuckets(
    dayBuckets,
    [{ _id: "2026-01-02", totalVisits: 5, newCases: 2 }],
    (row) => {
      const totalVisits = row?.totalVisits || 0;
      const newCases = row?.newCases || 0;
      return { totalVisits, newCases, oldCases: totalVisits - newCases };
    },
  );
  assert.deepEqual(patientsSeries[0], {
    key: "2026-01-01",
    label: "2026-01-01",
    totalVisits: 0,
    newCases: 0,
    oldCases: 0,
  });
  assert.deepEqual(patientsSeries[1], {
    key: "2026-01-02",
    label: "2026-01-02",
    totalVisits: 5,
    newCases: 2,
    oldCases: 3,
  });
});

test("admin graph middleware rejects anonymous, non-admin, and invalid queries", async (t) => {
  const app = express();
  app.use((req, _res, next) => {
    req.cookies = {};
    next();
  });

  app.get("/graphs/unauthenticated", authenticate, (_req, res) =>
    res.sendStatus(200),
  );
  for (const role of ["doctor", "admin"]) {
    app.get(
      `/graphs/${role}`,
      (req, _res, next) => {
        req.role = role;
        next();
      },
      authorize("admin"),
      validateQuery(adminGraphQuerySchema, {
        errorMessage: "Invalid graph query parameters",
      }),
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
    ["/graphs/unauthenticated", 401],
    ["/graphs/doctor?year=2026", 403],
    ["/graphs/admin?year=2026", 200],
    ["/graphs/admin?startDate=2026-12-01", 400],
  ]) {
    const response = await globalThis.fetch(`${baseUrl}${path}`);
    assert.equal(response.status, expected, path);
    await response.text();
  }
});
