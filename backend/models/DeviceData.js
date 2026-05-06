const mongoose = require('mongoose');

const DeviceDataSchema = new mongoose.Schema({
  heartRate: { type: Number, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  distance: { type: Number, required: true },
  temperature: { type: Number, required: true },
  humidity: { type: Number, required: true },
  fall: { type: Boolean, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DeviceData', DeviceDataSchema);
