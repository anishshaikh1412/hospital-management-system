import { Purchase } from "../models/purchaseSchema.js";
import Supplier from "../models/supplierSchema.js";
import {    
  paginateQuery,
} from "../utils/pagination.js";
import { sendError, sendSuccess } from "../utils/sendResponse.js";

const toBool = (v) => {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.toLowerCase() === "true";
  return undefined;
};


const buildSearchQuery = (search) => {
  if (!search) return null;

  return {
    $or: [
      { name: { $regex: search, $options: "i" } },
      { gstin: { $regex: search, $options: "i" } },
      { "contact.email": { $regex: search, $options: "i" } },
      { "contact.phone": { $regex: search, $options: "i" } },
      { "contact.address.street": { $regex: search, $options: "i" } },
      { "contact.address.city": { $regex: search, $options: "i" } },
      { "contact.address.state": { $regex: search, $options: "i" } },
      { "contact.address.country": { $regex: search, $options: "i" } },
      { "contact.address.postalCode": { $regex: search, $options: "i" } },
    ],
  };
};


export const createSupplier = async (req, res) => {
  try {
    const supplierData = {
      ...req.body,
      createdBy: req.userId,
    };
    const supplier = await Supplier.create(supplierData);
    return sendSuccess(res, 201, "Supplier created successfully", supplier);
  } catch (error) {
    return sendError(res, 500, "Failed to create supplier", error.message);
  }
};

export const getSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate("createdBy", "name email")
      .lean();
    if (!supplier) {
      return sendError(res, 404, "Supplier not found");
    }
    return sendSuccess(res, 200, null, supplier);
  } catch (error) {
    return sendError(res, 500, "Failed to retrieve supplier", error.message);
  }
};

export const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return sendError(res, 404, "Supplier not found");
    }
    const updatedSupplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    ).lean();
    return sendSuccess(
      res,
      200,
      "Supplier updated successfully",
      updatedSupplier,
    );
  } catch (error) {
    return sendError(res, 500, "Failed to update supplier", error.message);
  }
};

export const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return sendError(res, 404, "Supplier not found");
    }
    const hasPurchases = await Purchase.exists({ supplierId: req.params.id });
    if (hasPurchases) {
      return sendError(
        res,
        400,
        "Cannot delete supplier with associated purchases",
      );
    }
    await Supplier.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, "Supplier deleted successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to delete supplier", error.message);
  }
};

export const getAllSuppliers = async (req, res) => {
  try {
    const {
      search,
      isActive,
      page = 1,
      limit = 20,
      sortBy = "updatedAt",
      sortOrder = "desc",
    } = req.query;

    const query = {};
    // search
    const searchQuery = buildSearchQuery(search);
    if (searchQuery) Object.assign(query, searchQuery);

    // isActive filter
    const isActiveVal = toBool(isActive);
    if (typeof isActiveVal === "boolean") {
      query.isActive = isActiveVal;
    }

    const result = await paginateQuery({
      model: Supplier,
      query,
      page,
      limit,
      sortBy,
      sortOrder,
      select: "_id name email phoneNumber gstin isActive",
      // populate: { path: "createdBy", select: "name email" }
      lean: true,
    });

    return sendSuccess(res, 200, "Suppliers retrieved successfully", result);
  } catch (error) {
    return sendError(res, 500, "Failed to retrieve suppliers", error.message);
  }
};
