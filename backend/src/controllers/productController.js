import { Batch } from "../models/batchSchema.js";
import { Product } from "../models/productSchema.js";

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

export const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body, createdBy: req.userId };
    const product = await Product.create(productData);
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    sendError(res, 500, "Failed to create product", error);
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("createdBy", "name email")
      .lean();
    if (!product) {
      return sendError(res, 404, "Product not found");
    }
    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch product", error);
  }
};

export const updateProduct = async (req, res) => {
  try {
    // Prevent changing productType to maintain discriminator integrity
    if (req.body.productType) {
      return sendError(res, 400, "Cannot change product type after creation");
    }
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "name email");
    if (!product) {
      return sendError(res, 404, "Product not found");
    }
    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    sendError(res, 500, "Failed to update product", error);
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 404, "Product not found");
    }
    // Check for active batches
    const activeBatches = await Batch.find({
      productId: product._id,
      qty: { $gt: 0 },
    });
    if (activeBatches.length > 0) {
      return sendError(res, 400, "Cannot delete product with active batches");
    }
    await Batch.deleteMany({ productId: product._id });
    await product.deleteOne();
    res.status(200).json({
      success: true,
      message: "Product and associated batches deleted successfully",
    });
  } catch (error) {
    sendError(res, 500, "Failed to delete product", error);
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const {
      search = "",
      productType,
      isActive,
      page = "1",
      limit = "20",
      sortBy = "updatedAt",
      sortOrder = "desc",
    } = req.query;

    const query = {};
    if (productType) query.productType = productType;
    if (typeof isActive !== "undefined") {
      query.isActive = isActive === "true" || isActive === true;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
        { genericName: { $regex: search, $options: "i" } },
      ];
    }

    const projection = {
      _id: 1,
      name: 1,
      sku: 1,
      productType: 1,
      isActive: 1,
      genericName: 1,
      form: 1,
      strength: 1,
      updatedAt: 1,
    };

    const { items, pagination } = await paginateQuery(
      Product,
      query,
      page,
      limit,
      { sortBy, sortOrder },
      projection,
    );

    const formattedItems = items.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      sku: d.sku,
      productType: d.productType,
      genericName: d.genericName || null,
      form: d.form || null,
      strength: d.strength || null,
      isActive: d.isActive,
    }));

    res.status(200).json({
      success: true,
      data: formattedItems,
      pagination,
    });
  } catch (error) {
    sendError(res, 500, "Failed to fetch products", error);
  }
};
