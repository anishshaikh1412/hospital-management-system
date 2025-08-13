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
        item.batchId = batches[index][0]._id;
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
