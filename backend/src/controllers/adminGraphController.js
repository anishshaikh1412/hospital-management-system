import { Batch } from "../models/batchSchema.js";
import Patient from "../models/patientSchema.js";
import Payment from "../models/paymentSchema.js";
import { Product } from "../models/productSchema.js";
import { Purchase } from "../models/purchaseSchema.js";
import Visit from "../models/visitSchema.js";
import { sendError, sendSuccess } from "../utils/sendResponse.js";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const resolveGraphRange = (query = {}) => {
  if (query.startDate && query.endDate) {
    const start = new Date(`${query.startDate}T00:00:00.000Z`);
    const end = new Date(`${query.endDate}T00:00:00.000Z`);
    const endExclusive = new Date(end.getTime() + MS_PER_DAY);

    return {
      mode: "range",
      startDate: query.startDate,
      endDate: query.endDate,
      start,
      endExclusive,
      dateFormat: "%Y-%m-%d",
    };
  }

  const year = query.year ?? new Date().getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const endExclusive = new Date(Date.UTC(year + 1, 0, 1));

  return {
    mode: "year",
    year,
    start,
    endExclusive,
    dateFormat: "%Y-%m",
  };
};

export const buildEmptyBuckets = (range) => {
  if (range.mode === "year") {
    return MONTH_LABELS.map((label, index) => {
      const month = String(index + 1).padStart(2, "0");
      return { key: `${range.year}-${month}`, label };
    });
  }

  const buckets = [];
  for (
    let time = range.start.getTime();
    time < range.endExclusive.getTime();
    time += MS_PER_DAY
  ) {
    const key = new Date(time).toISOString().slice(0, 10);
    buckets.push({ key, label: key });
  }
  return buckets;
};

export const fillSeriesBuckets = (buckets, rows, createEmptyValues) => {
  const rowMap = new Map(rows.map((row) => [row._id, row]));

  return buckets.map(({ key, label }) => {
    const matched = rowMap.get(key);
    return {
      key,
      label,
      ...createEmptyValues(matched),
    };
  });
};

const getRangeMetadata = (range) =>
  range.mode === "year"
    ? { mode: range.mode, year: range.year }
    : { mode: range.mode, startDate: range.startDate, endDate: range.endDate };

export const getPaymentsGraph = async (req, res) => {
  try {
    const range = resolveGraphRange(req.query);
    const match = {
      paidAt: { $gte: range.start, $lt: range.endExclusive },
    };

    const [facetResult] = await Payment.aggregate([
      { $match: match },
      {
        $facet: {
          series: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: range.dateFormat,
                    date: "$paidAt",
                    timezone: "UTC",
                  },
                },
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          summary: [
            {
              $group: {
                _id: null,
                totalAmount: { $sum: "$amount" },
                totalCount: { $sum: 1 },
              },
            },
          ],
          methodBreakdown: [
            {
              $group: {
                _id: "$method",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
              },
            },
            { $sort: { totalAmount: -1 } },
          ],
        },
      },
    ]);

    const buckets = buildEmptyBuckets(range);
    const series = fillSeriesBuckets(
      buckets,
      facetResult?.series || [],
      (row) => ({
        totalAmount: row?.totalAmount || 0,
        count: row?.count || 0,
      }),
    );

    const summaryDoc = facetResult?.summary?.[0];
    const methodBreakdown = (facetResult?.methodBreakdown || []).map(
      (item) => ({
        method: item._id,
        totalAmount: item.totalAmount,
        count: item.count,
      }),
    );

    return sendSuccess(res, 200, "Payments graph data fetched successfully", {
      ...getRangeMetadata(range),
      summary: {
        totalAmount: summaryDoc?.totalAmount || 0,
        totalCount: summaryDoc?.totalCount || 0,
      },
      series,
      breakdown: methodBreakdown,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to fetch payments graph data", error);
  }
};

export const getExpensesGraph = async (req, res) => {
  try {
    const range = resolveGraphRange(req.query);
    const match = {
      invoiceDate: { $gte: range.start, $lt: range.endExclusive },
      status: { $ne: "cancelled" },
    };

    const [facetResult] = await Purchase.aggregate([
      { $match: match },
      {
        $facet: {
          series: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: range.dateFormat,
                    date: "$invoiceDate",
                    timezone: "UTC",
                  },
                },
                totalAmount: { $sum: { $ifNull: ["$grandTotal", 0] } },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          summary: [
            {
              $group: {
                _id: null,
                totalAmount: { $sum: { $ifNull: ["$grandTotal", 0] } },
                totalCount: { $sum: 1 },
              },
            },
          ],
          statusBreakdown: [
            {
              $group: {
                _id: "$status",
                totalAmount: { $sum: { $ifNull: ["$grandTotal", 0] } },
                count: { $sum: 1 },
              },
            },
            { $sort: { totalAmount: -1 } },
          ],
        },
      },
    ]);

    const buckets = buildEmptyBuckets(range);
    const series = fillSeriesBuckets(
      buckets,
      facetResult?.series || [],
      (row) => ({
        totalAmount: row?.totalAmount || 0,
        count: row?.count || 0,
      }),
    );

    const summaryDoc = facetResult?.summary?.[0];
    const statusBreakdown = (facetResult?.statusBreakdown || []).map(
      (item) => ({
        type: item._id,
        totalAmount: item.totalAmount,
        count: item.count,
      }),
    );

    return sendSuccess(res, 200, "Expenses graph data fetched successfully", {
      ...getRangeMetadata(range),
      summary: {
        totalAmount: summaryDoc?.totalAmount || 0,
        totalCount: summaryDoc?.totalCount || 0,
      },
      series,
      breakdown: statusBreakdown,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to fetch expenses graph data", error);
  }
};

export const getPatientsGraph = async (req, res) => {
  try {
    const range = resolveGraphRange(req.query);
    const match = {
      createdAt: { $gte: range.start, $lt: range.endExclusive },
    };

    const [[facetResult], newPatientsRegistered] = await Promise.all([
      Visit.aggregate([
        { $match: match },
        {
          $facet: {
            series: [
              {
                $group: {
                  _id: {
                    $dateToString: {
                      format: range.dateFormat,
                      date: "$createdAt",
                      timezone: "UTC",
                    },
                  },
                  totalVisits: { $sum: 1 },
                  newCases: {
                    $sum: {
                      $cond: [{ $eq: ["$visitType", "Registration"] }, 1, 0],
                    },
                  },
                },
              },
              { $sort: { _id: 1 } },
            ],
            summary: [
              {
                $group: {
                  _id: null,
                  totalVisits: { $sum: 1 },
                  newCases: {
                    $sum: {
                      $cond: [{ $eq: ["$visitType", "Registration"] }, 1, 0],
                    },
                  },
                },
              },
            ],
            visitTypeBreakdown: [
              {
                $group: {
                  _id: "$visitType",
                  count: { $sum: 1 },
                },
              },
              { $sort: { count: -1 } },
            ],
          },
        },
      ]),
      Patient.countDocuments(match),
    ]);

    const buckets = buildEmptyBuckets(range);
    const series = fillSeriesBuckets(
      buckets,
      facetResult?.series || [],
      (row) => {
        const totalVisits = row?.totalVisits || 0;
        const newCases = row?.newCases || 0;
        return {
          totalVisits,
          newCases,
          oldCases: totalVisits - newCases,
        };
      },
    );

    const summaryDoc = facetResult?.summary?.[0];
    const totalVisits = summaryDoc?.totalVisits || 0;
    const newCases = summaryDoc?.newCases || 0;
    const visitTypeBreakdown = (facetResult?.visitTypeBreakdown || []).map(
      (item) => ({
        visitType: item._id,
        count: item.count,
      }),
    );

    return sendSuccess(res, 200, "Patients graph data fetched successfully", {
      ...getRangeMetadata(range),
      summary: {
        totalVisits,
        newCases,
        oldCases: totalVisits - newCases,
        newPatientsRegistered,
      },
      series,
      breakdown: visitTypeBreakdown,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to fetch patients graph data", error);
  }
};

export const getInventoryGraph = async (req, res) => {
  try {
    const range = resolveGraphRange(req.query);
    const threshold = req.query.threshold ?? 10;

    const [totalItems, [batchSummary], itemTypeBreakdown, trendResult] =
      await Promise.all([
        Product.countDocuments({ isActive: true }),
        Batch.aggregate([
          {
            $group: {
              _id: null,
              totalStockValue: {
                $sum: { $multiply: ["$qty", "$purchaseRate"] },
              },
              outOfStock: {
                $sum: { $cond: [{ $lte: ["$qty", 0] }, 1, 0] },
              },
              lowStock: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $gt: ["$qty", 0] },
                        { $lte: ["$qty", threshold] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ]),
        Product.aggregate([
          { $match: { isActive: true } },
          {
            $lookup: {
              from: "batches",
              localField: "_id",
              foreignField: "productId",
              as: "batches",
            },
          },
          {
            $project: {
              productType: 1,
              productStock: { $sum: "$batches.qty" },
              productValue: {
                $sum: {
                  $map: {
                    input: "$batches",
                    as: "batch",
                    in: { $multiply: ["$$batch.qty", "$$batch.purchaseRate"] },
                  },
                },
              },
            },
          },
          {
            $group: {
              _id: "$productType",
              count: { $sum: 1 },
              totalStock: { $sum: "$productStock" },
              totalValue: { $sum: "$productValue" },
            },
          },
          { $sort: { count: -1 } },
        ]),
        Purchase.aggregate([
          {
            $match: {
              invoiceDate: { $gte: range.start, $lt: range.endExclusive },
              status: { $ne: "cancelled" },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: range.dateFormat,
                  date: "$invoiceDate",
                  timezone: "UTC",
                },
              },
              itemsAdded: { $sum: { $size: "$items" } },
              totalCost: { $sum: { $ifNull: ["$grandTotal", 0] } },
            },
          },
          { $sort: { _id: 1 } },
        ]),
      ]);

    const buckets = buildEmptyBuckets(range);
    const series = fillSeriesBuckets(buckets, trendResult || [], (row) => ({
      itemsAdded: row?.itemsAdded || 0,
      totalCost: row?.totalCost || 0,
    }));

    const breakdown = (itemTypeBreakdown || []).map((item) => ({
      type: item._id,
      count: item.count,
      totalStock: item.totalStock,
      totalValue: item.totalValue,
    }));

    return sendSuccess(res, 200, "Inventory graph data fetched successfully", {
      ...getRangeMetadata(range),
      summary: {
        totalItems,
        totalStockValue: batchSummary?.totalStockValue || 0,
        outOfStock: batchSummary?.outOfStock || 0,
        lowStock: batchSummary?.lowStock || 0,
        threshold,
      },
      series,
      breakdown,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to fetch inventory graph data", error);
  }
};
