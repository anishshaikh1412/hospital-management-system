import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    storeCode: { type: String, required: true, trim: true, index: true },

    batchNo: { type: String, trim: true },

    serialNo: { type: String, trim: true },

    mfgDate: { type: Date },
    expiryDate: { type: Date, index: true },

    mrpPerUom: { type: Number, required: true, min: 0 },
    purchaseRate: { type: Number, required: true, min: 0 },

    supplierName: { type: String, trim: true },

    qty: { type: Number, required: true, default: 0, min: 0 },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

batchSchema.index(
  { productId: 1, storeCode: 1, batchNo: 1, serialNo: 1 },
  { unique: true, partialFilterExpression: {} },
);

export const Batch = mongoose.model("Batch", batchSchema);
