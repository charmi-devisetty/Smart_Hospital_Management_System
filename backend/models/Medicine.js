const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  genericName: { type: String, trim: true },
  category: { type: String, required: true },
  manufacturer: { type: String },
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, default: 'tablets' },
  price: { type: Number, required: true },
  expiryDate: { type: Date, required: true },
  batchNumber: { type: String },
  description: { type: String },
  minStockLevel: { type: Number, default: 10 },
}, { timestamps: true });

medicineSchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.minStockLevel;
});

medicineSchema.virtual('isExpired').get(function () {
  return this.expiryDate < new Date();
});

module.exports = mongoose.model('Medicine', medicineSchema);
