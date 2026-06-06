const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['milk', 'curd', 'butter', 'ghee', 'paneer', 'cheese', 'cream', 'buttermilk', 'ice_cream', 'other'],
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      enum: ['liter', 'kg', 'gram', 'piece', 'pack'],
    },
    basePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    minStockLevel: { type: Number, default: 10 },
    description: String,
    shelfLife: Number,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
