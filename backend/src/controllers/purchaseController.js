import { Batch } from "../models/batchSchema.js";
import { Purchase } from "../models/purchaseSchema.js";
// import { User } from "../models/userSchema.js";

export const createPurchase = async (req, res) => {
  try {
    const purchaseData = {
      ...req.body,
      createdBy: req.user?._id,
    };
    const purchase = await Purchase.create(purchaseData);
    res.status(201).json({
      success: true,
      message: "Purchase order created successfully",
      data: purchase,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create purchase order",
      error: error.message,
    });
  }
};

export const getPurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate("items.productId", "name sku")
      .populate("createdBy", "name email");
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase order not found",
      });
    }
    res.status(200).json({
      success: true,
      data: purchase,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch purchase order",
      error: error.message,
    });
  }
};

export const updatePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase order not found",
      });
    }
    if (purchase.status === "posted") {
      return res.status(400).json({
        success: false,
        message: "Cannot update a posted purchase order",
      });
    }
    const updatedPurchase = await Purchase.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );
    res.status(200).json({
      success: true,
      message: "Purchase order updated successfully",
      data: updatedPurchase,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update purchase order",
      error: error.message,
    });
  }
};

export const deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase order not found",
      });
    }
    if (purchase.status === "posted") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a posted purchase order",
      });
    }
    await purchase.deleteOne();
    res.status(200).json({
      success: true,
      message: "Purchase order deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete purchase order",
      error: error.message,
    });
  }
};

export const updatePurchaseStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase order not found",
      });
    }
    if (purchase.status === "posted" && status === "posted") {
      return res.status(400).json({
        success: false,
        message: "Purchase order is already posted",
      });
    }
    if (purchase.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot modify a cancelled purchase order",
      });
    }

    if (status === "posted") {
      const batchPromises = purchase.items.map((item) =>
        Batch.create({
          productId: item.productId,
          storeCode: item.storeCode,
          batchNo: item.batchNo,
          serialNo: item.serialNo,
          mfgDate: item.mfgDate,
          expiryDate: item.expiryDate,
          mrpPerUom: item.mrpPerUom,
          purchaseRate: item.purchaseRate,
          supplierName: purchase.supplierName,
          qty: item.qty,
          createdBy: req.user?._id,
        }),
      );
      await Promise.all(batchPromises);
    }

    purchase.status = status;
    await purchase.save();

    res.status(200).json({
      success: true,
      message: `Purchase order status updated to ${status}`,
      data: purchase,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update purchase order status",
      error: error.message,
    });
  }
};

export const searchPurchases = async (req, res) => {
  try {
    const { storeCode, status, page, limit } = req.query;
    const query = {};

    if (storeCode) query["items.storeCode"] = storeCode;
    if (status) query.status = status;

    const purchases = await Purchase.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("items.productId", "name sku")
      .populate("createdBy", "name email");

    const total = await Purchase.countDocuments(query);

    res.status(200).json({
      success: true,
      data: purchases,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to search purchase orders",
      error: error.message,
    });
  }
};
