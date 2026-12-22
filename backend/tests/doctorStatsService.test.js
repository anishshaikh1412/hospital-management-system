import assert from "node:assert/strict";
import { describe, it } from "node:test";

import mongoose from "mongoose";

import {
  doctorDailyStatsQuerySchema,
  doctorMonthlyStatsQuerySchema,
  doctorOverviewQuerySchema,
  doctorVisitTypesQuerySchema,
  doctorWeeklyStatsQuerySchema,
} from "../src/middleware/validations/doctorValidation.js";
import {
  addDaysToIsoDate,
  buildDailyBuckets,
  buildMonthlyBuckets,
  buildScopeMatch,
  buildVisitTypeBreakdown,
  buildWeeklyBuckets,
  computePercentageChange,
  getMondayOfIsoDate,
  getStartOfDayUtc,
  getTodayIsoInTimeZone,
} from "../src/services/doctorStatsService.js";

describe("doctorStatsService pure helpers", () => {
  it("builds scope filter for mine and clinic", () => {
    const idStr = "65f1a2b3c4d5e6f7a8b9c0d1";
    const mineMatch = buildScopeMatch("mine", idStr);
    assert.equal(Array.isArray(mineMatch.$or), true);
    assert.equal(mineMatch.$or.length, 2);
    assert.ok(mineMatch.$or[0]["doctors.doctorId"] instanceof mongoose.Types.ObjectId);
    assert.equal(mineMatch.$or[0]["doctors.doctorId"].toString(), idStr);
    assert.equal(mineMatch.$or[1]["diagnoses.doctorId"].toString(), idStr);

    assert.deepEqual(buildScopeMatch("clinic", idStr), {});
  });

  it("computes percentage change accurately across edge cases", () => {
    assert.equal(computePercentageChange(0, 0), 0);
    assert.equal(computePercentageChange(5, 0), 100);
    assert.equal(computePercentageChange(15, 10), 50);
    assert.equal(computePercentageChange(5, 10), -50);
    assert.equal(computePercentageChange(10, 30), -66.7);
  });

  it("resolves Monday of ISO date and timezone day boundaries", () => {
    assert.equal(getMondayOfIsoDate("2026-12-18"), "2026-12-14");
    assert.equal(getMondayOfIsoDate("2026-12-20"), "2026-12-14");
    assert.equal(getMondayOfIsoDate("2026-12-14"), "2026-12-14");
    assert.equal(addDaysToIsoDate("2026-12-28", 7), "2027-01-04");

    const utcInstant = new Date("2026-12-18T19:00:00.000Z");
    assert.equal(getTodayIsoInTimeZone(utcInstant, "Asia/Kolkata"), "2026-12-19");
    assert.equal(getTodayIsoInTimeZone(utcInstant, "UTC"), "2026-12-18");

    const istStart = getStartOfDayUtc("2026-12-18", "Asia/Kolkata");
    assert.equal(istStart.toISOString(), "2026-12-17T18:30:00.000Z");
  });

  it("zero-fills 7 daily buckets from Monday to Sunday", () => {
    const buckets = buildDailyBuckets("2026-12-14", [
      {
        _id: "2026-12-14",
        totalVisits: 4,
        newCases: 1,
        returningCases: 3,
        uniquePatients: 4,
      },
      {
        _id: "2026-12-18",
        totalVisits: 2,
        newCases: 2,
        returningCases: 0,
        uniquePatients: 2,
      },
    ]);

    assert.equal(buckets.length, 7);
    assert.equal(buckets[0].date, "2026-12-14");
    assert.equal(buckets[0].totalVisits, 4);
    assert.equal(buckets[1].totalVisits, 0);
    assert.equal(buckets[4].date, "2026-12-18");
    assert.equal(buckets[4].newCases, 2);
    assert.equal(buckets[6].date, "2026-12-20");
  });

  it("aggregates daily rows into 12 weekly buckets with unique patient deduplication", () => {
    const buckets = buildWeeklyBuckets("2026-09-28", 12, [
      {
        _id: "2026-09-28",
        totalVisits: 2,
        newCases: 1,
        returningCases: 1,
        patientIds: ["p1", "p2"],
      },
      {
        _id: "2026-09-30",
        totalVisits: 1,
        newCases: 0,
        returningCases: 1,
        patientIds: ["p1"],
      },
    ]);

    assert.equal(buckets.length, 12);
    assert.equal(buckets[0].weekStart, "2026-09-28");
    assert.equal(buckets[0].weekEnd, "2026-10-04");
    assert.equal(buckets[0].totalVisits, 3);
    assert.equal(buckets[0].newCases, 1);
    assert.equal(buckets[0].returningCases, 2);
    assert.equal(buckets[0].uniquePatients, 2);
    assert.equal(buckets[11].totalVisits, 0);
  });

  it("zero-fills 12 monthly buckets", () => {
    const buckets = buildMonthlyBuckets(2026, [
      {
        _id: 1,
        totalVisits: 10,
        newCases: 4,
        returningCases: 6,
        uniquePatients: 8,
      },
      {
        _id: 12,
        totalVisits: 7,
        newCases: 2,
        returningCases: 5,
        uniquePatients: 6,
      },
    ]);

    assert.equal(buckets.length, 12);
    assert.equal(buckets[0].month, "January");
    assert.equal(buckets[0].totalVisits, 10);
    assert.equal(buckets[5].month, "June");
    assert.equal(buckets[5].totalVisits, 0);
    assert.equal(buckets[11].month, "December");
    assert.equal(buckets[11].uniquePatients, 6);
  });

  it("builds complete visit type breakdown with percentages", () => {
    const result = buildVisitTypeBreakdown([
      { _id: "Checkup", count: 5 },
      { _id: "Registration", count: 3 },
      { _id: "Emergency", count: 2 },
    ]);

    assert.equal(result.totalVisits, 10);
    assert.equal(result.breakdown.length, 5);
    const checkup = result.breakdown.find((b) => b.visitType === "Checkup");
    const renewal = result.breakdown.find((b) => b.visitType === "Renewal");
    assert.equal(checkup.count, 5);
    assert.equal(checkup.percentage, 50);
    assert.equal(renewal.count, 0);
    assert.equal(renewal.percentage, 0);
  });
});

describe("doctorValidation stats schemas", () => {
  it("applies defaults and rejects invalid inputs", () => {
    const overview = doctorOverviewQuerySchema.parse({});
    assert.deepEqual(overview, { scope: "mine", timezone: "UTC" });

    assert.throws(() =>
      doctorDailyStatsQuerySchema.parse({ weekStart: "2026-02-30" }),
    );
    assert.throws(() =>
      doctorOverviewQuerySchema.parse({ timezone: "Invalid/Zone" }),
    );
    assert.throws(() =>
      doctorWeeklyStatsQuerySchema.parse({ weeks: "99" }),
    );
    assert.throws(() =>
      doctorMonthlyStatsQuerySchema.parse({ year: "1999" }),
    );
    assert.throws(() =>
      doctorVisitTypesQuerySchema.parse({ period: "decade" }),
    );

    const parsedWeekly = doctorWeeklyStatsQuerySchema.parse({
      scope: "clinic",
      timezone: "Asia/Kolkata",
      weeks: "8",
    });
    assert.equal(parsedWeekly.weeks, 8);
    assert.equal(parsedWeekly.scope, "clinic");
  });
});
