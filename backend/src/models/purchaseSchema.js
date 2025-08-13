import mongoose from "mongoose";

const purchaseItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: "Batch" },
    storeCode: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 1 },
    purchaseRate: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const purchaseSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, trim: true, unique: true },
    invoiceDate: { type: Date, required: true },
    invoiceUrl: { type: String, trim: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    items: { type: [purchaseItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["draft", "posted", "cancelled"],
      default: "draft",
      index: true,
    },
  },
  { timestamps: true },
);

purchaseSchema.pre("validate", function (next) {
  this.subtotal = this.items.reduce(
    (acc, item) => acc + item.qty * item.purchaseRate,
    0,
  );
  this.grandTotal = this.subtotal - this.discount;
  next();
});

export const Purchase = mongoose.model("Purchase", purchaseSchema);
