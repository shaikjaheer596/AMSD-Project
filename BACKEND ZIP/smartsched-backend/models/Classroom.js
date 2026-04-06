const mongoose = require("mongoose");

const ClassroomSchema = new mongoose.Schema({
  name:     { type: String, required: true, unique: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  location: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Classroom", ClassroomSchema);
