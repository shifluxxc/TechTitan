const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    systolicBP: { type: Number }, // mmHg
    diastolicBP: { type: Number }, // mmHg
    heartRate: { type: Number }, // bpm
    spo2: { type: Number }, // %
    weight: { type: Number }, // kg
    notes: { type: String },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vitals', vitalsSchema);


