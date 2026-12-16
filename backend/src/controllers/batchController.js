import mongoose from "mongoose";

import { Batch } from "../models/batchSchema.js";
import { Product } from "../models/productSchema.js";
import { Purchase } from "../models/purchaseSchema.js";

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

export const createBatch = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId).session(session);
    if (!product) {
      throw new Error("Product not found");
    }
    const batchData = { ...req.body, createdBy: req.userId };
    const batch = await Batch.create([batchData], { session });
    await session.commitTransaction();
    res.status(201).json({
      success: true,
      message: "Batch created successfully",
      data: batch[0],
    });
  } catch (error) {
    await session.abortTransaction();
    sendError(res, 500, "Failed to create batch", error);
  } finally {
    session.endSession();
  }
};

export const getBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate("productId", "name sku")
      .populate("createdBy", "name email")
      .lean();
    if (!batch) {
      return sendError(res, 404, "Batch not found");
    }

    const purchases = await Purchase.find({
      "items.batchId": req.params.id,
    })
      .populate("items.productId", "name sku")
      .populate("createdBy", "name email")
      .populate("supplierId", "name")
      .lean();

    res.status(200).json({
      success: true,
      data: {
        batch,
        purchases,
      },
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch batch", error);
  }
};

export const getAllBatchesOfProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return sendError(res, 404, "Product not found");
    }

    const batches = await Batch.find({ productId: product._id })
      .populate("productId", "name sku")
      .populate("createdBy", "name email")
      .lean();

    // Calculate totals
    let totalQuantity = 0;
    let totalPurchaseValue = 0;
    let totalMrpValue = 0;

    batches.forEach((batch) => {
      totalQuantity += batch.qty || 0;
      totalPurchaseValue += (batch.purchaseRate || 0) * (batch.qty || 0);
      totalMrpValue += (batch.mrpPerUom || 0) * (batch.qty || 0);
    });

    res.status(200).json({
      success: true,
      data: batches,
      totals: {
        totalQuantity,
        totalPurchaseValue,
        totalMrpValue,
      },
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch batches", error);
  }
};

export const updateBatch = async (req, res) => {
  try {
    if (req.body.productId) {
      return sendError(res, 400, "Cannot update productId");
    }
    const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("productId", "name sku")
      .populate("createdBy", "name email");
    if (!batch) {
      return sendError(res, 404, "Batch not found");
    }
    res.status(200).json({
      success: true,
      message: "Batch updated successfully",
      data: batch,
    });
  } catch (error) {
    sendError(res, 500, "Failed to update batch", error);
  }
};

export const getAllBatches = async (req, res) => {
  try {
    const {
      productId,
      storeCode,
      batchNo,
      serialNo,
      page = "1",
      limit = "20",
      sortBy = "updatedAt",
      sortOrder = "desc",
    } = req.query;
    const query = {};
    if (productId) query.productId = productId;
    if (storeCode) query.storeCode = storeCode;
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (batchNo) query.batchNo = new RegExp(escapeRegExp(batchNo), "i");
    if (serialNo) query.serialNo = new RegExp(escapeRegExp(serialNo), "i");

    const projection = {
      _id: 1,
      productId: 1,
      storeCode: 1,
      batchNo: 1,
      serialNo: 1,
      mfgDate: 1,
      expiryDate: 1,
      mrpPerUom: 1,
      purchaseRate: 1,
      qty: 1,
      updatedAt: 1,
    };

    const { items, pagination } = await paginateQuery(
      Batch,
      query,
      page,
      limit,
      { sortBy, sortOrder },
      projection,
    );

    const batches = await Batch.populate(items, [
      { path: "productId", select: "name sku" },
      { path: "createdBy", select: "name email" },
    ]);

    res.status(200).json({
      success: true,
      data: batches,
      pagination,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch batches", error);
  }
};

export const deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return sendError(res, 404, "Batch not found");
    }
    if (batch.qty > 0) {
      return sendError(res, 400, "Cannot delete batch with positive quantity");
    }
    await batch.deleteOne();
    res.status(200).json({
      success: true,
      message: "Batch deleted successfully",
    });
  } catch (error) {
    sendError(res, 500, "Failed to delete batch", error);
  }
};

export const getBatchMetrics = async (req, res) => {
  try {
    const metrics = await Batch.aggregate([
      {
        $group: {
          _id: null,
          expiredCount: {
            $sum: {
              $cond: [{ $lt: ["$expiryDate", new Date()] }, 1, 0],
            },
          },
          nearExpiryCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$expiryDate", new Date()] },
                    {
                      $lt: [
                        "$expiryDate",
                        new Date(
                          new Date().setMonth(new Date().getMonth() + 3),
                        ),
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
          safeCount: {
            $sum: {
              $cond: [
                {
                  $gte: [
                    "$expiryDate",
                    new Date(new Date().setMonth(new Date().getMonth() + 3)),
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: metrics[0] || { expiredCount: 0, nearExpiryCount: 0, safeCount: 0 },
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch batch metrics", error);
  }
};

export const getLowStockBatches = async (req, res) => {
  try {
    const {
      productId,
      storeCode,
      page = "1",
      limit = "20",
      sortBy = "updatedAt",
      sortOrder = "desc",
      threshold = 10,
    } = req.query;

    const query = { qty: { $lt: parseInt(threshold) } };
    if (productId) query.productId = productId;
    if (storeCode) query.storeCode = storeCode;

    const projection = {
      _id: 1,
      productId: 1,
      storeCode: 1,
      batchNo: 1,
      serialNo: 1,
      mfgDate: 1,
      expiryDate: 1,
      mrpPerUom: 1,
      purchaseRate: 1,
      qty: 1,
      updatedAt: 1,
    };

    const { items, pagination } = await paginateQuery(
      Batch,
      query,
      page,
      limit,
      { sortBy, sortOrder },
      projection,
    );

    const batches = await Batch.populate(items, [
      { path: "productId", select: "name sku" },
      { path: "createdBy", select: "name email" },
    ]);

    res.status(200).json({
      success: true,
      data: batches,
      pagination,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch low stock batches", error);
  }
};

export const getInventorySummary = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });

    const outOfStockProducts = await Batch.aggregate([
      {
        $group: {
          _id: "$productId",
          totalQty: { $sum: "$qty" },
        },
      },
      {
        $match: {
          totalQty: 0,
        },
      },
      { $count: "outOfStock" },
    ]);

    const expiredBatchesCount = await Batch.countDocuments({
      expiryDate: { $lte: new Date() },
    });

    const nearExpiryBatchesCount = await Batch.countDocuments({
      expiryDate: {
        $gt: new Date(),
        $lte: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      },
    });

    const totalStockValue = await Batch.aggregate([
      {
        $group: {
          _id: null,
          totalPurchaseValue: {
            $sum: { $multiply: ["$purchaseRate", "$qty"] },
          },
          totalMrpValue: { $sum: { $multiply: ["$mrpPerUom", "$qty"] } },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        outOfStockProducts: outOfStockProducts[0]?.outOfStock || 0,
        expiredBatchesCount,
        nearExpiryBatchesCount,
        totalStockValue: totalStockValue[0] || {
          totalPurchaseValue: 0,
          totalMrpValue: 0,
        },
      },
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch inventory summary", error);
  }
};
