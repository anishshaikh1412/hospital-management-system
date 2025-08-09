import mongoose from "mongoose";

export const UOM = [
  "tablet",
  "capsule",
  "ml",
  "mg",
  "g",
  "l",
  "box",
  "piece",
  "bottle",
  "vial",
  "ampoule",
  "sachet",
  "strip",
  "kit",
  "unit",
];

export const ProductType = [
  "medicine",
  "consumable",
  "equipment",
  "implant",
  "reagent",
  "utility",
  "other",
];

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    genericName: { type: String, trim: true },
    productType: { type: String, enum: ProductType, required: true },

    uom: {
      primary: { type: String, enum: UOM, required: true },
      dispense: { type: String, enum: UOM },
      multiplier: { type: Number, min: 0 },
    },

    codes: {
      HSN: { type: String, trim: true },
      GTIN: [{ type: String, trim: true }],
      UDI: { type: String, trim: true },
      custom: [{ system: String, code: String }],
    },
    gstPct: { type: Number, min: 0, max: 100 },
    brand: { type: String, trim: true },
    manufacturer: { type: String, trim: true },

    drug: {
      form: { type: String, trim: true },
      strength: { type: String, trim: true },
      rxOnly: { type: Boolean, default: false },
      schedule: { type: String, trim: true },
      refrigeration: { type: Boolean, default: false },
    },

    minLevel: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({
  name: "text",
  genericName: "text",
  brand: "text",
  manufacturer: "text",
});

export const Product = mongoose.model("Product", productSchema);
