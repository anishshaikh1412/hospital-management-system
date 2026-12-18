import mongoose from "mongoose";

import { Batch } from "../models/batchSchema.js";
import { Product } from "../models/productSchema.js";
import { Purchase } from "../models/purchaseSchema.js";

// Shared utilities (same as batchController)
const sendError = (res, status, message, error) => {
  res.status(status).json({
    success: false,
    message,
    error: error?.message || "Unknown error",
  });
};

const paginateQuery = async (model, query, page, limit, sort, projection) => {
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const sortOrder = sort.sortOrder === "asc" ? 1 : -1;
  const sortField = sort.sortBy || "updatedAt";

  const [docs, total] = await Promise.all([
    model
      .find(query)
      .select(projection)
      .sort({ [sortField]: sortOrder })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    model.countDocuments(query),
  ]);

  return {
    items: docs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.max(Math.ceil(total / limitNum), 1),
      hasPrev: pageNum > 1,
      hasNext: pageNum < Math.ceil(total / limitNum),
    },
  };
};

export const createPurchase = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const purchaseData = { ...req.body, createdBy: req.userId };
    // Validate productIds
    for (const item of purchaseData.items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) throw new Error(`Product not found: ${item.productId}`);
    }
    const purchase = await Purchase.create([purchaseData], { session });
    await session.commitTransaction();
    res.status(201).json({
      success: true,
      message: "Purchase order created successfully",
      data: purchase[0],
    });
  } catch (error) {
    await session.abortTransaction();
    sendError(res, 500, "Failed to create purchase order", error);
  } finally {
    session.endSession();
  }
};

export const getPurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate("items.productId", "name sku")
      .populate("createdBy", "name email")
      .lean();

    if (!purchase) {
      return sendError(res, 404, "Purchase order not found");
    }

    // Populate batch details for each item that has a batchId
    if (purchase.items && purchase.items.length > 0) {
      const batchIds = purchase.items
        .filter((item) => item.batchId)
        .map((item) => item.batchId);

      if (batchIds.length > 0) {
        const batches = await Batch.find({ _id: { $in: batchIds } }).lean();

        // Create a map for quick lookup
        const batchMap = batches.reduce((map, batch) => {
          map[batch._id.toString()] = batch;
          return map;
        }, {});

        // Add batch details to each item
        purchase.items = purchase.items.map((item) => {
          if (item.batchId && batchMap[item.batchId.toString()]) {
            return {
              ...item,
              batchDetails: batchMap[item.batchId.toString()],
            };
          }
          return item;
        });
      }
    }
    res.status(200).json({
      success: true,
      data: purchase,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch purchase order", error);
  }
};

export const updatePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return sendError(res, 404, "Purchase order not found");
    }
    if (purchase.status === "posted") {
      return sendError(res, 400, "Cannot update a posted purchase order");
    }
    const updatedPurchase = await Purchase.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    )
      .populate("items.productId", "name sku")
      .populate("createdBy", "name email");
    res.status(200).json({
      success: true,
      message: "Purchase order updated successfully",
      data: updatedPurchase,
    });
  } catch (error) {
    sendError(res, 500, "Failed to update purchase order", error);
  }
};

export const deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return sendError(res, 404, "Purchase order not found");
    }
    if (purchase.status === "posted") {
      return sendError(res, 400, "Cannot delete a posted purchase order");
    }
    await purchase.deleteOne();
    res.status(200).json({
      success: true,
      message: "Purchase order deleted successfully",
    });
  } catch (error) {
    sendError(res, 500, "Failed to delete purchase order", error);
  }
};

export const updatePurchaseStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { status } = req.body;
    const purchase = await Purchase.findById(req.params.id).session(session);
    if (!purchase) {
      throw new Error("Purchase order not found");
    }
    if (purchase.status === "posted" && status === "posted") {
      throw new Error("Purchase order is already posted");
    }
    if (purchase.status === "cancelled") {
      throw new Error("Cannot modify a cancelled purchase order");
    }

    if (status === "posted") {
      const batchPromises = purchase.items.map((item) =>
        Batch.create(
          [
            {
              productId: item.productId,
              storeCode: item.storeCode,
              batchNo: item.batchNo || `BATCH-${Date.now()}`,
              serialNo: item.serialNo,
              mfgDate: item.mfgDate,
              expiryDate: item.expiryDate,
              mrpPerUom: item.mrpPerUom || item.purchaseRate,
              purchaseRate: item.purchaseRate,
              qty: item.qty,
              createdBy: req.userId,
            },
          ],
          { session },
        ),
      );
      const batches = await Promise.all(batchPromises);
      purchase.items.forEach((item, index) => {
        item.batchId = batches.at(index)[0]._id;
      });
    }

    purchase.status = status;
    await purchase.save({ session });
    await session.commitTransaction();

    const populatedPurchase = await Purchase.findById(purchase._id)
      .populate("items.productId", "name sku")
      .populate("createdBy", "name email");
    res.status(200).json({
      success: true,
      message: `Purchase order status updated to ${status}`,
      data: populatedPurchase,
    });
  } catch (error) {
    await session.abortTransaction();
    sendError(res, 500, "Failed to update purchase order status", error);
  } finally {
    session.endSession();
  }
};

export const searchPurchases = async (req, res) => {
  try {
    const {
      storeCode,
      status,
      page = "1",
      limit = "20",
      sortBy = "updatedAt",
      sortOrder = "desc",
    } = req.query;
    const query = {};
    if (storeCode) query["items.storeCode"] = storeCode;
    if (status) query.status = status;

    const projection = {
      _id: 1,
      invoiceNo: 1,
      invoiceDate: 1,
      supplierId: 1,
      items: 1,
      subtotal: 1,
      discount: 1,
      grandTotal: 1,
      status: 1,
      updatedAt: 1,
    };

    const { items, pagination } = await paginateQuery(
      Purchase,
      query,
      page,
      limit,
      { sortBy, sortOrder },
      projection,
    );

    const purchases = await Purchase.populate(items, [
      { path: "items.productId", select: "name sku" },
      { path: "createdBy", select: "name email" },
    ]);

    res.status(200).json({
      success: true,
      data: purchases,
      pagination,
    });
  } catch (error) {
    sendError(res, 500, "Failed to search purchase orders", error);
  }
};

export const getPurchasesByDateRange = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      storeCode,
      status,
      page = "1",
      limit = "20",
    } = req.query;

    // Validate date inputs
    if (!startDate || !endDate) {
      return sendError(res, 400, "Both startDate and endDate are required");
    }

    // Build date filter
    const dateFilter = {
      $gte: new Date(new Date(startDate).setHours(0, 0, 0, 0)),
      $lt: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
    };

    // Build query
    const query = {
      invoiceDate: dateFilter,
      ...(storeCode && { "items.storeCode": storeCode }),
      ...(status && { status }),
    };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const [purchases, total] = await Promise.all([
      Purchase.find(query)
        .populate("items.productId", "name sku")
        .populate("createdBy", "name email")
        .sort({ invoiceDate: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Purchase.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: purchases,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.max(Math.ceil(total / limitNum), 1),
        hasPrev: pageNum > 1,
        hasNext: pageNum < Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch purchases by date range", error);
  }
};

// Get purchase analytics by period
export const getPurchaseAnalytics = async (req, res) => {
  try {
    const { period = "month", year, month, storeCode } = req.query;

    const matchConditions = {};
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    // Build date range based on period
    if (period === "year") {
      const targetYear = year ? parseInt(year) : currentYear;
      matchConditions.invoiceDate = {
        $gte: new Date(targetYear, 0, 1),
        $lt: new Date(targetYear + 1, 0, 1),
      };
    } else if (period === "month") {
      const targetYear = year ? parseInt(year) : currentYear;
      const targetMonth = month ? parseInt(month) - 1 : currentMonth;
      matchConditions.invoiceDate = {
        $gte: new Date(targetYear, targetMonth, 1),
        $lt: new Date(targetYear, targetMonth + 1, 1),
      };
    } else if (period === "week") {
      const today = new Date();
      const weekStart = new Date(
        today.setDate(today.getDate() - today.getDay()),
      );
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);

      matchConditions.invoiceDate = {
        $gte: weekStart,
        $lt: weekEnd,
      };
    }

    if (storeCode) {
      matchConditions["items.storeCode"] = storeCode;
    }

    const analytics = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: null,
          totalPurchases: { $sum: 1 },
          totalValue: { $sum: "$grandTotal" },
          averageOrderValue: { $avg: "$grandTotal" },
          totalItems: { $sum: { $size: "$items" } },
          statusBreakdown: {
            $push: {
              status: "$status",
              value: "$grandTotal",
              date: "$invoiceDate",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalPurchases: 1,
          totalValue: 1,
          averageOrderValue: { $round: ["$averageOrderValue", 2] },
          totalItems: 1,
          statusBreakdown: 1,
        },
      },
    ]);

    // Get status-wise breakdown
    const statusStats = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalValue: { $sum: "$grandTotal" },
        },
      },
    ]);

    // Get top suppliers
    const topSuppliers = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: "$supplierId",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$grandTotal" },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
    ]);

    // Get daily trends for the period
    const dailyTrends = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$invoiceDate" },
            },
          },
          orders: { $sum: 1 },
          value: { $sum: "$grandTotal" },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        analytics: analytics[0] || {
          totalPurchases: 0,
          totalValue: 0,
          averageOrderValue: 0,
          totalItems: 0,
        },
        statusStats,
        topSuppliers,
        dailyTrends,
        period,
        filters: { year, month, storeCode },
      },
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch purchase analytics", error);
  }
};

// Get overall purchase statistics
export const getPurchaseStats = async (req, res) => {
  try {
    const { period = "all" } = req.query;

    const matchConditions = {};

    // Set date range based on period
    if (period !== "all") {
      const now = new Date();
      let startDate;

      switch (period) {
        case "today":
          startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
          );
          break;
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(0);
      }

      matchConditions.invoiceDate = { $gte: startDate };
    }

    const stats = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: null,
          totalPurchases: { $sum: 1 },
          totalValue: { $sum: "$grandTotal" },
          totalDiscount: { $sum: "$discount" },
          averageOrderValue: { $avg: "$grandTotal" },
          maxOrderValue: { $max: "$grandTotal" },
          minOrderValue: { $min: "$grandTotal" },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          },
          postedOrders: {
            $sum: { $cond: [{ $eq: ["$status", "posted"] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
          totalItems: { $sum: { $size: "$items" } },
        },
      },
    ]);

    // Get supplier statistics
    const supplierStats = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: "$supplierId",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$grandTotal" },
          avgOrderValue: { $avg: "$grandTotal" },
        },
      },
      { $sort: { totalSpent: -1 } },
      {
        $group: {
          _id: null,
          uniqueSuppliers: { $sum: 1 },
          suppliers: { $push: "$$ROOT" },
        },
      },
    ]);

    // Get product statistics from purchase items
    const productStats = await Purchase.aggregate([
      { $match: matchConditions },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          totalQuantity: { $sum: "$items.qty" },
          totalValue: {
            $sum: { $multiply: ["$items.qty", "$items.purchaseRate"] },
          },
          orderCount: { $sum: 1 },
          avgPurchaseRate: { $avg: "$items.purchaseRate" },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
    ]);

    // Get monthly trends
    const monthlyTrends = await Purchase.aggregate([
      { $match: matchConditions },
      {
        $group: {
          _id: {
            year: { $year: "$invoiceDate" },
            month: { $month: "$invoiceDate" },
          },
          orderCount: { $sum: 1 },
          totalValue: { $sum: "$grandTotal" },
          avgOrderValue: { $avg: "$grandTotal" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 },
    ]);

    const result = {
      overview: stats[0] || {
        totalPurchases: 0,
        totalValue: 0,
        totalDiscount: 0,
        averageOrderValue: 0,
        maxOrderValue: 0,
        minOrderValue: 0,
        pendingOrders: 0,
        postedOrders: 0,
        cancelledOrders: 0,
        totalItems: 0,
      },
      suppliers: {
        uniqueSuppliers: supplierStats[0]?.uniqueSuppliers || 0,
        topSuppliers: supplierStats?.suppliers?.slice(0, 5) || [],
      },
      topProducts: productStats,
      monthlyTrends,
      period,
    };

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch purchase statistics", error);
  }
};

// Get purchase dashboard summary
export const getPurchaseDashboard = async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Get counts for different periods
    const [todayStats, weekStats, monthStats, yearStats, recentPurchases] =
      await Promise.all([
        // Today's stats
        Purchase.aggregate([
          { $match: { invoiceDate: { $gte: startOfToday } } },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              value: { $sum: "$grandTotal" },
              pending: {
                $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
              },
              posted: {
                $sum: { $cond: [{ $eq: ["$status", "posted"] }, 1, 0] },
              },
            },
          },
        ]),

        // Week stats
        Purchase.aggregate([
          { $match: { invoiceDate: { $gte: startOfWeek } } },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              value: { $sum: "$grandTotal" },
            },
          },
        ]),

        // Month stats
        Purchase.aggregate([
          { $match: { invoiceDate: { $gte: startOfMonth } } },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              value: { $sum: "$grandTotal" },
            },
          },
        ]),

        // Year stats
        Purchase.aggregate([
          { $match: { invoiceDate: { $gte: startOfYear } } },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              value: { $sum: "$grandTotal" },
            },
          },
        ]),

        // Recent purchases
        Purchase.find({})
          .populate("items.productId", "name")
          .populate("createdBy", "name")
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    // Get status distribution
    const statusDistribution = await Purchase.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          value: { $sum: "$grandTotal" },
        },
      },
    ]);

    // Calculate completion rate (posted orders / total orders)
    const totalOrders = await Purchase.countDocuments({});
    const postedOrders = await Purchase.countDocuments({ status: "posted" });
    const completionRate =
      totalOrders > 0 ? Math.round((postedOrders / totalOrders) * 100) : 0;

    const dashboard = {
      summary: {
        today: todayStats[0] || { count: 0, value: 0, pending: 0, posted: 0 },
        week: weekStats || { count: 0, value: 0 },
        month: monthStats || { count: 0, value: 0 },
        year: yearStats || { count: 0, value: 0 },
      },
      statusDistribution,
      completionRate,
      recentPurchases,
    };

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch purchase dashboard", error);
  }
};
