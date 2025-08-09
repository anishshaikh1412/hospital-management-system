import { Batch } from "../models/batchSchema.js";
import { Product } from "../models/productSchema.js";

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
    res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "createdBy",
      "name email",
    );
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    await Batch.deleteMany({ productId: product._id });
    await product.deleteOne();
    res.status(200).json({
      success: true,
      message: "Product and associated batches deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const {
      search = "",
      productType,
      isActive,
      page = 1,
      limit = 20,
      sortBy = "updatedAt",
      sortOrder = "desc",
    } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const query = {};
    if (productType) query.productType = productType;

    if (typeof isActive !== "undefined") {
      if (isActive === "true" || isActive === true) query.isActive = true;
      else if (isActive === "false" || isActive === false)
        query.isActive = false;
    }

    // Safe regex builder
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    if (search) {
      const regex = new RegExp(escapeRegExp(search), "i");
      query.$or = [
        { name: regex },
        { sku: regex },
        { genericName: regex },
        { "codes.HSN": regex },
        { "codes.UDI": regex },
        { "codes.GTIN": regex },
        { "codes.custom.code": regex },
      ];
    }

    const projection = {
      id: 1,
      name: 1,
      sku: 1,
      genericName: 1,
      productType: 1,
      isActive: 1,
      "codes.HSN": 1,
      "drug.form": 1,
      "drug.strength": 1,
      updatedAt: 1,
    };

    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const [docs, total] = await Promise.all([
      Product.find(query)
        .select(projection)
        .sort(sort)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
    ]);

    const items = docs.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      sku: d.sku,
      genericName: d.genericName,
      hsn: d?.codes?.HSN ?? null,
      productType: d.productType,
      form: d?.drug?.form ?? null,
      strength: d?.drug?.strength ?? null,
      isActive: d.isActive,
    }));

    const pages = Math.max(Math.ceil(total / limitNum), 1);

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages,
        hasPrev: pageNum > 1,
        hasNext: pageNum < pages,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};
