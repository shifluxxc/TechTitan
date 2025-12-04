const mongoose = require('mongoose');

const providerNotesSchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    note: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProviderNotes', providerNotesSchema);


