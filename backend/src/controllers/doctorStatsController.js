import {
  getDoctorDailyStats,
  getDoctorMonthlyStats,
  getDoctorOverviewStats,
  getDoctorVisitTypeBreakdown,
  getDoctorWeeklyStats,
} from "../services/doctorStatsService.js";

const handleStatsError = (res, contextLabel, error) => {
  console.error(`Error fetching ${contextLabel}:`, error);
  return res.status(500).json({
    success: false,
    message: `Failed to fetch ${contextLabel}`,
    error: error.message,
  });
};

export const getOverviewStats = async (req, res) => {
  try {
    const { scope, timezone } = req.query;
    const data = await getDoctorOverviewStats({
      scope,
      doctorId: req.userId,
      timezone,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return handleStatsError(res, "doctor overview stats", error);
  }
};

export const getDailyTrends = async (req, res) => {
  try {
    const { scope, timezone, weekStart } = req.query;
    const data = await getDoctorDailyStats({
      scope,
      doctorId: req.userId,
      weekStart,
      timezone,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return handleStatsError(res, "doctor daily patient trends", error);
  }
};

export const getWeeklyTrends = async (req, res) => {
  try {
    const { scope, timezone, endDate, weeks } = req.query;
    const data = await getDoctorWeeklyStats({
      scope,
      doctorId: req.userId,
      endDate,
      weeks,
      timezone,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return handleStatsError(res, "doctor weekly patient trends", error);
  }
};

export const getMonthlyTrends = async (req, res) => {
  try {
    const { scope, timezone, year } = req.query;
    const data = await getDoctorMonthlyStats({
      scope,
      doctorId: req.userId,
      year,
      timezone,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return handleStatsError(res, "doctor monthly patient trends", error);
  }
};

export const getVisitTypeBreakdown = async (req, res) => {
  try {
    const { scope, timezone, period } = req.query;
    const data = await getDoctorVisitTypeBreakdown({
      scope,
      doctorId: req.userId,
      period,
      timezone,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return handleStatsError(res, "doctor visit type breakdown", error);
  }
};
