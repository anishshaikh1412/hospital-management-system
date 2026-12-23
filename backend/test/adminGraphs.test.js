import assert from "node:assert/strict";
import test from "node:test";

import {
  buildEmptyBuckets,
  fillSeriesBuckets,
  resolveGraphRange,
} from "../src/controllers/adminGraphController.js";
import {
  adminGraphQuerySchema,
  adminInventoryGraphQuerySchema,
} from "../src/middleware/validations/adminValidation.js";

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

  const inventoryParsed = adminInventoryGraphQuerySchema.parse({
    year: "2026",
  });
  assert.equal(inventoryParsed.year, 2026);
  assert.equal(inventoryParsed.threshold, 10);
});

test("admin graph query validation rejects invalid or unbounded queries", () => {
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
      startDate: "2026-02-30",
      endDate: "2026-03-01",
    }).success,
    false,
  );
  assert.equal(
    adminGraphQuerySchema.safeParse({
      startDate: "2024-01-01",
      endDate: "2026-01-01",
    }).success,
    false,
  );
  assert.equal(adminGraphQuerySchema.safeParse({ extra: "1" }).success, false);
  assert.equal(
    adminInventoryGraphQuerySchema.safeParse({ threshold: "-1" }).success,
    false,
  );
});

test("graph bucket helpers zero-fill year and range series in order", () => {
  const yearRange = resolveGraphRange({ year: 2026 });
  assert.equal(yearRange.mode, "year");
  const yearBuckets = buildEmptyBuckets(yearRange);
  assert.equal(yearBuckets.length, 12);
  assert.equal(yearBuckets[0].key, "2026-01");
  assert.equal(yearBuckets[11].key, "2026-12");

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
});
