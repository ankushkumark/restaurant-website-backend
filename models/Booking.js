const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  name: String,
  phone: String,
  persons: String,
  date: String,
  time: String,
  message: String
});

module.exports = mongoose.model("Booking", bookingSchema);
