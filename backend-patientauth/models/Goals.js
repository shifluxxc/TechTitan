const mongoose = require('mongoose');

const goalsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    targetSteps: { type: Number, default: 10000 },
    targetSleepHours: { type: Number, default: 8 },
    targetWaterIntakeLiters: { type: Number, default: 2.5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Goals', goalsSchema);


