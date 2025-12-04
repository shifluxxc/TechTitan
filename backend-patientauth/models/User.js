const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['patient', 'provider', 'admin'], default: 'patient' },
    age: { type: Number },
    medicalConditions: { type: String }, // Simple text field for MVP; can be structured later
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);


