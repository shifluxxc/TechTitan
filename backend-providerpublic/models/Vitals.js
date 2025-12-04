const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    systolicBP: Number,
    diastolicBP: Number,
    heartRate: Number,
    spo2: Number,
    weight: Number,
    notes: String,
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vitals', vitalsSchema);


