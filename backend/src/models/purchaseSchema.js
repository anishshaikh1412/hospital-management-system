// models/purchase.model.ts
import mongoose from "mongoose";

const purchaseItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    storeCode: { type: String, required: true, trim: true },

    batchNo: { type: String, trim: true },
    serialNo: { type: String, trim: true },

    mfgDate: { type: Date },
    expiryDate: { type: Date },

    qty: { type: Number, required: true, min: 1 },
    mrpPerUom: { type: Number, required: true, min: 0 },
    purchaseRate: { type: Number, required: true, min: 0 },

    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const purchaseSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, trim: true },
    invoiceDate: { type: Date, required: true },
    invoiceUrl: { type: String, trim: true },
    supplierName: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    items: { type: [purchaseItemSchema], validate: (v) => v.length > 0 },

    subtotal: { type: Number, required: true, min: 0 }, //before taxes and discounts
    discount: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 }, //after taxes and discounts

    status: {
      type: String,
      enum: ["draft", "posted", "cancelled"],
      default: "draft",
      index: true,
    },
  },
  { timestamps: true },
);

purchaseSchema.index({ invoiceNo: 1 }, { unique: true });

export const Purchase = mongoose.model("Purchase", purchaseSchema);
