const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['medication', 'water', 'activity', 'custom'], default: 'custom' },
    label: { type: String, required: true },
    timeOfDay: { type: String, required: true }, // HH:mm or similar
    daysOfWeek: [{ type: String }], // e.g. ['Mon', 'Wed', 'Fri']
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminders', reminderSchema);


