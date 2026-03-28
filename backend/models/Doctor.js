const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  experience: { type: Number, required: true },
  availableDays: {
    type: [String],
    enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
    default: ['Monday','Tuesday','Wednesday','Thursday','Friday']
  },
  availableTimeStart: { type: String, default: '09:00' },
  availableTimeEnd: { type: String, default: '17:00' },
  slotDuration: { type: Number, default: 30 },
  fee: { type: Number, required: true },
  bio: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
