const mongoose = require("mongoose");

const ScheduleSchema = new mongoose.Schema({
  course:    { type: mongoose.Schema.Types.ObjectId, ref: "Course",    required: true },
  faculty:   { type: mongoose.Schema.Types.ObjectId, ref: "Faculty",   required: true },
  classroom: { type: mongoose.Schema.Types.ObjectId, ref: "Classroom", required: true },
  day:       { type: String, required: true, enum: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"] },
  startTime: { type: String, required: true },  // "08:00"
  endTime:   { type: String, required: true },  // "09:00"
}, { timestamps: true });

module.exports = mongoose.model("Schedule", ScheduleSchema);
