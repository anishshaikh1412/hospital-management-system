import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ["medicine", "equipment", "utility", "consumable", "other"],
    required: true,
  },
  brand: { type: String },
  stock: { type: Number, required: true },
  unit: {
    type: String,
    enum: ["tablet", "capsule", "ml", "mg", "box", "piece", "bottle"],
  },
  expiryDate: { type: Date },
  pricePerUnit: { type: Number, required: true },
  supplier: { type: String },
  purchaseDate: { type: Date, default: Date.now },
  maxmimumRetailPricePerUnit: { type: Number, required: true },
  totalCost: { type: Number, required: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

inventorySchema.index({ name: "text", type: "text", brand: "text" });

export default mongoose.model("Inventory", inventorySchema);
