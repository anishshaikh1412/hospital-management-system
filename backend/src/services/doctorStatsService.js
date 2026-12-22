import mongoose from "mongoose";

import Patient from "../models/patientSchema.js";
import Visit from "../models/visitSchema.js";

export const VISIT_TYPES = [
  "Checkup",
  "Follow-up",
  "Emergency",
  "Registration",
  "Renewal",
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const pad2 = (num) => String(num).padStart(2, "0");

export const formatIsoDate = (year, month, day) =>
  `${year}-${pad2(month)}-${pad2(day)}`;

export const parseIsoDate = (isoDate) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { year, month, day };
};

export const addDaysToIsoDate = (isoDate, deltaDays) => {
  const { year, month, day } = parseIsoDate(isoDate);
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return formatIsoDate(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
  );
};

export const getMondayOfIsoDate = (isoDate) => {
  const { year, month, day } = parseIsoDate(isoDate);
  const utcDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
  return addDaysToIsoDate(isoDate, diffToMonday);
};

export const getTimeZoneDateParts = (date, timezone = "UTC") => {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const partsMap = new Map(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  );

  const rawHour = Number(partsMap.get("hour"));
  return {
    year: Number(partsMap.get("year")),
    month: Number(partsMap.get("month")),
    day: Number(partsMap.get("day")),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(partsMap.get("minute")),
    second: Number(partsMap.get("second")),
  };
};

const getTimeZoneOffsetMs = (utcDate, timezone) => {
  const parts = getTimeZoneDateParts(utcDate, timezone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  const utcWholeSeconds = Math.floor(utcDate.getTime() / 1000) * 1000;
  return asUtc - utcWholeSeconds;
};

export const zonedWallTimeToUtcDate = (
  year,
  month,
  day,
  hour,
  minute,
  second,
  ms,
  timezone = "UTC",
) => {
  const guessMs = Date.UTC(year, month - 1, day, hour, minute, second, ms);
  const guess = new Date(guessMs);
  const offset1 = getTimeZoneOffsetMs(guess, timezone);
  const candidate = new Date(guessMs - offset1);
  const offset2 = getTimeZoneOffsetMs(candidate, timezone);
  if (offset2 !== offset1) {
    return new Date(guessMs - offset2);
  }
  return candidate;
};

export const getStartOfDayUtc = (isoDate, timezone = "UTC") => {
  const { year, month, day } = parseIsoDate(isoDate);
  return zonedWallTimeToUtcDate(year, month, day, 0, 0, 0, 0, timezone);
};

export const getEndOfDayUtc = (isoDate, timezone = "UTC") => {
  const { year, month, day } = parseIsoDate(isoDate);
  return zonedWallTimeToUtcDate(year, month, day, 23, 59, 59, 999, timezone);
};

export const getTodayIsoInTimeZone = (now = new Date(), timezone = "UTC") => {
  const parts = getTimeZoneDateParts(now, timezone);
  return formatIsoDate(parts.year, parts.month, parts.day);
};

export const formatShortDayLabel = (isoDate) => {
  const { year, month, day } = parseIsoDate(isoDate);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

export const formatWeekRangeLabel = (startIso, endIso) => {
  const startParts = parseIsoDate(startIso);
  const endParts = parseIsoDate(endIso);
  const startDate = new Date(
    Date.UTC(startParts.year, startParts.month - 1, startParts.day),
  );
  const endDate = new Date(
    Date.UTC(endParts.year, endParts.month - 1, endParts.day),
  );
  const startText = startDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });
  const endText = endDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });
  return `${startText} - ${endText}`;
};

export const computePercentageChange = (current, previous) => {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

export const buildScopeMatch = (scope, doctorId) => {
  if (scope === "clinic") {
    return {};
  }
  const doctorObjectId =
    typeof doctorId === "string"
      ? new mongoose.Types.ObjectId(doctorId)
      : doctorId;
  return {
    $or: [
      { "doctors.doctorId": doctorObjectId },
      { "diagnoses.doctorId": doctorObjectId },
    ],
  };
};

const EFFECTIVE_DATE_STAGE = {
  $addFields: {
    effectiveDate: { $ifNull: ["$visitDate", "$createdAt"] },
  },
};

export const buildDailyBuckets = (weekStartIso, aggregatedRows) => {
  const byDate = new Map(aggregatedRows.map((row) => [row._id, row]));
  const days = [];

  for (let i = 0; i < 7; i += 1) {
    const dateIso = addDaysToIsoDate(weekStartIso, i);
    const hit = byDate.get(dateIso);
    days.push({
      date: dateIso,
      label: formatShortDayLabel(dateIso),
      totalVisits: hit?.totalVisits ?? 0,
      newCases: hit?.newCases ?? 0,
      returningCases: hit?.returningCases ?? 0,
      uniquePatients: hit?.uniquePatients ?? 0,
    });
  }

  return days;
};

export const buildWeeklyBuckets = (
  firstWeekStartIso,
  weeksCount,
  aggregatedDailyRows,
) => {
  const byDate = new Map(aggregatedDailyRows.map((row) => [row._id, row]));
  const weeks = [];

  for (let w = 0; w < weeksCount; w += 1) {
    const weekStartIso = addDaysToIsoDate(firstWeekStartIso, w * 7);
    const weekEndIso = addDaysToIsoDate(weekStartIso, 6);

    let totalVisits = 0;
    let newCases = 0;
    let returningCases = 0;
    const uniquePatientSet = new Set();

    for (let d = 0; d < 7; d += 1) {
      const dayIso = addDaysToIsoDate(weekStartIso, d);
      const hit = byDate.get(dayIso);
      if (hit) {
        totalVisits += hit.totalVisits ?? 0;
        newCases += hit.newCases ?? 0;
        returningCases += hit.returningCases ?? 0;
        for (const pid of hit.patientIds ?? []) {
          uniquePatientSet.add(String(pid));
        }
      }
    }

    weeks.push({
      weekStart: weekStartIso,
      weekEnd: weekEndIso,
      label: formatWeekRangeLabel(weekStartIso, weekEndIso),
      totalVisits,
      newCases,
      returningCases,
      uniquePatients: uniquePatientSet.size,
    });
  }

  return weeks;
};

export const buildMonthlyBuckets = (year, aggregatedRows) => {
  const byMonth = new Map(aggregatedRows.map((row) => [row._id, row]));
  return MONTH_NAMES.map((monthName, idx) => {
    const monthNumber = idx + 1;
    const hit = byMonth.get(monthNumber);
    return {
      monthNumber,
      month: monthName,
      shortMonth: monthName.slice(0, 3),
      totalVisits: hit?.totalVisits ?? 0,
      newCases: hit?.newCases ?? 0,
      returningCases: hit?.returningCases ?? 0,
      uniquePatients: hit?.uniquePatients ?? 0,
      year,
    };
  });
};

export const buildVisitTypeBreakdown = (aggregatedRows) => {
  const byType = new Map(aggregatedRows.map((row) => [row._id, row.count]));
  const totalVisits = VISIT_TYPES.reduce(
    (sum, type) => sum + (byType.get(type) ?? 0),
    0,
  );

  const breakdown = VISIT_TYPES.map((type) => {
    const count = byType.get(type) ?? 0;
    const percentage =
      totalVisits > 0 ? Number(((count / totalVisits) * 100).toFixed(1)) : 0;
    return {
      visitType: type,
      count,
      percentage,
    };
  });

  return { totalVisits, breakdown };
};

const summarizeBuckets = (buckets) =>
  buckets.reduce(
    (acc, item) => ({
      totalVisits: acc.totalVisits + item.totalVisits,
      newCases: acc.newCases + item.newCases,
      returningCases: acc.returningCases + item.returningCases,
    }),
    { totalVisits: 0, newCases: 0, returningCases: 0 },
  );

const buildPeriodBucketPipeline = (startUtc, endUtc) => [
  {
    $match: {
      effectiveDate: { $gte: startUtc, $lte: endUtc },
    },
  },
  {
    $group: {
      _id: null,
      totalVisits: { $sum: 1 },
      newCases: {
        $sum: { $cond: [{ $eq: ["$visitType", "Registration"] }, 1, 0] },
      },
      returningCases: {
        $sum: { $cond: [{ $ne: ["$visitType", "Registration"] }, 1, 0] },
      },
    },
  },
];

const formatKpiBucket = (currentDoc, previousDoc) => {
  const currentTotal = currentDoc?.totalVisits ?? 0;
  const previousTotal = previousDoc?.totalVisits ?? 0;
  return {
    totalVisits: currentTotal,
    previousVisits: previousTotal,
    percentageChange: computePercentageChange(currentTotal, previousTotal),
    newCases: currentDoc?.newCases ?? 0,
    returningCases: currentDoc?.returningCases ?? 0,
  };
};

export const getDoctorOverviewStats = async ({
  scope = "mine",
  doctorId,
  timezone = "UTC",
  now = new Date(),
}) => {
  const scopeMatch = buildScopeMatch(scope, doctorId);
  const todayIso = getTodayIsoInTimeZone(now, timezone);
  const yesterdayIso = addDaysToIsoDate(todayIso, -1);

  const thisWeekStartIso = getMondayOfIsoDate(todayIso);
  const thisWeekEndIso = addDaysToIsoDate(thisWeekStartIso, 6);
  const lastWeekStartIso = addDaysToIsoDate(thisWeekStartIso, -7);
  const lastWeekEndIso = addDaysToIsoDate(thisWeekStartIso, -1);

  const { year, month } = parseIsoDate(todayIso);
  const thisMonthStartIso = formatIsoDate(year, month, 1);
  const thisMonthLastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const thisMonthEndIso = formatIsoDate(year, month, thisMonthLastDay);

  const prevMonthYear = month === 1 ? year - 1 : year;
  const prevMonthNum = month === 1 ? 12 : month - 1;
  const prevMonthStartIso = formatIsoDate(prevMonthYear, prevMonthNum, 1);
  const prevMonthLastDay = new Date(
    Date.UTC(prevMonthYear, prevMonthNum, 0),
  ).getUTCDate();
  const prevMonthEndIso = formatIsoDate(
    prevMonthYear,
    prevMonthNum,
    prevMonthLastDay,
  );

  const [facetResult] = await Visit.aggregate([
    { $match: scopeMatch },
    EFFECTIVE_DATE_STAGE,
    {
      $facet: {
        today: buildPeriodBucketPipeline(
          getStartOfDayUtc(todayIso, timezone),
          getEndOfDayUtc(todayIso, timezone),
        ),
        yesterday: buildPeriodBucketPipeline(
          getStartOfDayUtc(yesterdayIso, timezone),
          getEndOfDayUtc(yesterdayIso, timezone),
        ),
        thisWeek: buildPeriodBucketPipeline(
          getStartOfDayUtc(thisWeekStartIso, timezone),
          getEndOfDayUtc(thisWeekEndIso, timezone),
        ),
        lastWeek: buildPeriodBucketPipeline(
          getStartOfDayUtc(lastWeekStartIso, timezone),
          getEndOfDayUtc(lastWeekEndIso, timezone),
        ),
        thisMonth: buildPeriodBucketPipeline(
          getStartOfDayUtc(thisMonthStartIso, timezone),
          getEndOfDayUtc(thisMonthEndIso, timezone),
        ),
        lastMonth: buildPeriodBucketPipeline(
          getStartOfDayUtc(prevMonthStartIso, timezone),
          getEndOfDayUtc(prevMonthEndIso, timezone),
        ),
        allTime: [
          {
            $group: {
              _id: null,
              totalVisits: { $sum: 1 },
              patientIds: { $addToSet: "$patientId" },
            },
          },
        ],
      },
    },
  ]);

  const visitPatientIds = new Set(
    (facetResult?.allTime?.[0]?.patientIds ?? []).map((id) => String(id)),
  );

  if (scope === "mine") {
    const doctorObjectId =
      typeof doctorId === "string"
        ? new mongoose.Types.ObjectId(doctorId)
        : doctorId;
    const assignedPatientIds = await Patient.distinct("_id", {
      "assignedDoctor.doctorId": doctorObjectId,
    });
    for (const pid of assignedPatientIds) {
      visitPatientIds.add(String(pid));
    }
  }

  return {
    scope,
    timezone,
    today: formatKpiBucket(facetResult?.today?.[0], facetResult?.yesterday?.[0]),
    week: formatKpiBucket(facetResult?.thisWeek?.[0], facetResult?.lastWeek?.[0]),
    month: formatKpiBucket(
      facetResult?.thisMonth?.[0],
      facetResult?.lastMonth?.[0],
    ),
    totalUniquePatients: visitPatientIds.size,
    totalVisitsAllTime: facetResult?.allTime?.[0]?.totalVisits ?? 0,
  };
};

export const getDoctorDailyStats = async ({
  scope = "mine",
  doctorId,
  weekStart,
  timezone = "UTC",
  now = new Date(),
}) => {
  const anchorIso = weekStart || getTodayIsoInTimeZone(now, timezone);
  const weekStartIso = getMondayOfIsoDate(anchorIso);
  const weekEndIso = addDaysToIsoDate(weekStartIso, 6);

  const startUtc = getStartOfDayUtc(weekStartIso, timezone);
  const endUtc = getEndOfDayUtc(weekEndIso, timezone);
  const scopeMatch = buildScopeMatch(scope, doctorId);

  const rows = await Visit.aggregate([
    { $match: scopeMatch },
    EFFECTIVE_DATE_STAGE,
    { $match: { effectiveDate: { $gte: startUtc, $lte: endUtc } } },
    {
      $group: {
        _id: {
          $dateToString: {
            date: "$effectiveDate",
            format: "%Y-%m-%d",
            timezone,
          },
        },
        totalVisits: { $sum: 1 },
        newCases: {
          $sum: { $cond: [{ $eq: ["$visitType", "Registration"] }, 1, 0] },
        },
        returningCases: {
          $sum: { $cond: [{ $ne: ["$visitType", "Registration"] }, 1, 0] },
        },
        patientIds: { $addToSet: "$patientId" },
      },
    },
    {
      $project: {
        _id: 1,
        totalVisits: 1,
        newCases: 1,
        returningCases: 1,
        uniquePatients: { $size: "$patientIds" },
      },
    },
  ]);

  const dailyStats = buildDailyBuckets(weekStartIso, rows);
  return {
    scope,
    timezone,
    weekStart: weekStartIso,
    weekEnd: weekEndIso,
    summary: summarizeBuckets(dailyStats),
    dailyStats,
  };
};

export const getDoctorWeeklyStats = async ({
  scope = "mine",
  doctorId,
  endDate,
  weeks = 12,
  timezone = "UTC",
  now = new Date(),
}) => {
  const anchorIso = endDate || getTodayIsoInTimeZone(now, timezone);
  const lastWeekStartIso = getMondayOfIsoDate(anchorIso);
  const lastWeekEndIso = addDaysToIsoDate(lastWeekStartIso, 6);
  const firstWeekStartIso = addDaysToIsoDate(
    lastWeekStartIso,
    -(weeks - 1) * 7,
  );

  const startUtc = getStartOfDayUtc(firstWeekStartIso, timezone);
  const endUtc = getEndOfDayUtc(lastWeekEndIso, timezone);
  const scopeMatch = buildScopeMatch(scope, doctorId);

  const rows = await Visit.aggregate([
    { $match: scopeMatch },
    EFFECTIVE_DATE_STAGE,
    { $match: { effectiveDate: { $gte: startUtc, $lte: endUtc } } },
    {
      $group: {
        _id: {
          $dateToString: {
            date: "$effectiveDate",
            format: "%Y-%m-%d",
            timezone,
          },
        },
        totalVisits: { $sum: 1 },
        newCases: {
          $sum: { $cond: [{ $eq: ["$visitType", "Registration"] }, 1, 0] },
        },
        returningCases: {
          $sum: { $cond: [{ $ne: ["$visitType", "Registration"] }, 1, 0] },
        },
        patientIds: { $addToSet: "$patientId" },
      },
    },
  ]);

  const weeklyStats = buildWeeklyBuckets(firstWeekStartIso, weeks, rows);
  return {
    scope,
    timezone,
    startDate: firstWeekStartIso,
    endDate: lastWeekEndIso,
    weeks,
    summary: summarizeBuckets(weeklyStats),
    weeklyStats,
  };
};

export const getDoctorMonthlyStats = async ({
  scope = "mine",
  doctorId,
  year,
  timezone = "UTC",
  now = new Date(),
}) => {
  const targetYear =
    year ?? getTimeZoneDateParts(now, timezone).year;
  const startUtc = getStartOfDayUtc(`${targetYear}-01-01`, timezone);
  const endUtc = getEndOfDayUtc(`${targetYear}-12-31`, timezone);
  const scopeMatch = buildScopeMatch(scope, doctorId);

  const rows = await Visit.aggregate([
    { $match: scopeMatch },
    EFFECTIVE_DATE_STAGE,
    { $match: { effectiveDate: { $gte: startUtc, $lte: endUtc } } },
    {
      $group: {
        _id: { $month: { date: "$effectiveDate", timezone } },
        totalVisits: { $sum: 1 },
        newCases: {
          $sum: { $cond: [{ $eq: ["$visitType", "Registration"] }, 1, 0] },
        },
        returningCases: {
          $sum: { $cond: [{ $ne: ["$visitType", "Registration"] }, 1, 0] },
        },
        patientIds: { $addToSet: "$patientId" },
      },
    },
    {
      $project: {
        _id: 1,
        totalVisits: 1,
        newCases: 1,
        returningCases: 1,
        uniquePatients: { $size: "$patientIds" },
      },
    },
  ]);

  const monthlyStats = buildMonthlyBuckets(targetYear, rows);
  return {
    scope,
    timezone,
    year: targetYear,
    summary: summarizeBuckets(monthlyStats),
    monthlyStats,
  };
};

export const getDoctorVisitTypeBreakdown = async ({
  scope = "mine",
  doctorId,
  period = "month",
  timezone = "UTC",
  now = new Date(),
}) => {
  const scopeMatch = buildScopeMatch(scope, doctorId);
  const todayIso = getTodayIsoInTimeZone(now, timezone);
  const { year, month } = parseIsoDate(todayIso);

  let dateFilter = null;
  if (period === "week") {
    const startIso = getMondayOfIsoDate(todayIso);
    const endIso = addDaysToIsoDate(startIso, 6);
    dateFilter = {
      $gte: getStartOfDayUtc(startIso, timezone),
      $lte: getEndOfDayUtc(endIso, timezone),
    };
  } else if (period === "month") {
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    dateFilter = {
      $gte: getStartOfDayUtc(formatIsoDate(year, month, 1), timezone),
      $lte: getEndOfDayUtc(formatIsoDate(year, month, lastDay), timezone),
    };
  } else if (period === "year") {
    dateFilter = {
      $gte: getStartOfDayUtc(`${year}-01-01`, timezone),
      $lte: getEndOfDayUtc(`${year}-12-31`, timezone),
    };
  }

  const pipeline = [{ $match: scopeMatch }, EFFECTIVE_DATE_STAGE];
  if (dateFilter) {
    pipeline.push({ $match: { effectiveDate: dateFilter } });
  }
  pipeline.push({
    $group: {
      _id: "$visitType",
      count: { $sum: 1 },
    },
  });

  const rows = await Visit.aggregate(pipeline);
  const { totalVisits, breakdown } = buildVisitTypeBreakdown(rows);

  return {
    scope,
    timezone,
    period,
    totalVisits,
    breakdown,
  };
};
