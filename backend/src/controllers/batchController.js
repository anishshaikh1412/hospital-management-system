import { Batch } from "../models/batchSchema.js";
// import { Product } from '../models/productSchema.js';

export const createBatch = async (req, res) => {
  try {
    const batchData = { ...req.body, createdBy: req.user._id };
    const batch = await Batch.create(batchData);
    res.status(201).json({
      success: true,
      message: "Batch created successfully",
      data: batch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create batch",
      error: error.message,
    });
  }
};

export const getBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate("productId", "name sku")
      .populate("createdBy", "name email");
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }
    res.status(200).json({
      success: true,
      data: batch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch batch",
      error: error.message,
    });
  }
};

export const updateBatch = async (req, res) => {
  try {
    const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Batch updated successfully",
      data: batch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update batch",
      error: error.message,
    });
  }
};

export const searchBatch = async (req, res) => {
  try {
    const { productId, storeCode, batchNo, serialNo, page, limit } = req.query;
    const query = {};

    if (productId) {
      query.productId = productId;
    }
    if (storeCode) {
      query.storeCode = storeCode;
    }
    if (batchNo) {
      query.batchNo = new RegExp(batchNo, "i");
    }
    if (serialNo) {
      query.serialNo = new RegExp(serialNo, "i");
    }

    const batches = await Batch.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("productId", "name sku")
      .populate("createdBy", "name email");

    const total = await Batch.countDocuments(query);

    res.status(200).json({
      success: true,
      data: batches,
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
      message: "Failed to search batches",
      error: error.message,
    });
  }
};

export const deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findByIdAndDelete(req.params.id);
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Batch deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete batch",
      error: error.message,
    });
  }
};
