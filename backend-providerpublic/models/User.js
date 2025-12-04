const mongoose = require('mongoose');

// Mirror of core user model for shared DB
const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, lowercase: true, trim: true },
    role: { type: String },
    age: Number,
    medicalConditions: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);


