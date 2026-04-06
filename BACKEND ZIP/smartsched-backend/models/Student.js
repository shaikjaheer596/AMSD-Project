const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  rollNo:   { type: String, required: true, unique: true, uppercase: true },
  password: { type: String, required: true },
  course:   { type: String, default: "" },
  year:     { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.models.Student || mongoose.model("Student", StudentSchema);