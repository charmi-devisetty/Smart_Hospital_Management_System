const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  medicines: [{
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    instructions: { type: String },
  }],
  diagnosis: { type: String, required: true },
  notes: { type: String },
  isDispensed: { type: Boolean, default: false },
  dispensedAt: { type: Date },
  dispensedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderStatus: { type: String, enum: ['not-ordered', 'paid', 'accepted-order', 'delivered'], default: 'not-ordered' },
}, { timestamps: true });

module.exports = mongoose.model('Prescription', prescriptionSchema);
