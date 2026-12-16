// productSchema.js
import mongoose from "mongoose";

export const UOM = [
  "tablet",
  "capsule",
  "ml",
  "g",
  "box",
  "piece",
  "unit",
  "bottle",
];
export const ProductType = ["medicine", "consumable", "equipment"];

const baseProductSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, unique: true },
    name: { type: String, required: true, trim: true },
    productType: { type: String, enum: ProductType, required: true },
    uom: { type: String, enum: UOM, required: true },
    gstPct: { type: Number, min: 0, max: 100 },
    brand: { type: String, trim: true },
    manufacturer: { type: String, trim: true },
    minLevel: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
    discriminatorKey: "productType",
  },
);

// --- Discriminator extensions
const medicineSchema = new mongoose.Schema({
  genericName: { type: String, trim: true },
  form: { type: String, trim: true },
  strength: { type: String, trim: true },
  rxOnly: { type: Boolean, default: false },
  schedule: { type: String, trim: true },
  refrigeration: { type: Boolean, default: false },
});

// If you don't need extra fields for these types, empty schemas are fine:
const consumableSchema = new mongoose.Schema({});
const equipmentSchema = new mongoose.Schema({});

// Indexes
baseProductSchema.index({ name: "text", sku: "text" });

// Base model (guarded for hot-reload environments)
export const Product =
  mongoose.models.Product || mongoose.model("Product", baseProductSchema);

// Discriminators (export them if you want to use directly)
export const Medicine = Product.discriminator("medicine", medicineSchema);
export const Consumable = Product.discriminator("consumable", consumableSchema);
export const Equipment = Product.discriminator("equipment", equipmentSchema);
