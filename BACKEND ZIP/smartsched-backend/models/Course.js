const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  code:    { type: String, required: true, unique: true, uppercase: true, trim: true },
  credits: { type: Number, required: true, min: 1, max: 5 },
}, { timestamps: true });

module.exports = mongoose.model("Course", CourseSchema);
