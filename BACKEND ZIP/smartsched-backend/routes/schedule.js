const express  = require("express");
const mongoose = require("mongoose");
const router   = express.Router();

const ScheduleSchema = new mongoose.Schema({
  course:     { type: mongoose.Schema.Types.ObjectId, ref: "Course",    required: true },
  faculty:    { type: mongoose.Schema.Types.ObjectId, ref: "Faculty",   required: true },
  classroom:  { type: mongoose.Schema.Types.ObjectId, ref: "Classroom", required: true },
  day:        { type: String, required: true, enum: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"] },
  startTime:  { type: String, required: true },
  endTime:    { type: String, required: true },
  // New fields for variation
  program:    { type: String, default: "B.Tech" }, // B.Tech, Pharmacy, MCA
  department: { type: String, default: "" },        // CSE, ECE, MECH etc
  year:       { type: String, default: "" },        // 1st, 2nd, 3rd, 4th
  section:    { type: String, default: "" },        // A, B, C
}, { timestamps: true });

const Schedule = mongoose.models.Schedule || mongoose.model("Schedule", ScheduleSchema);

const toMins = (t) => { const [h,m] = t.split(":").map(Number); return h*60+m; };
const overlaps = (s1,e1,s2,e2) => toMins(s1) < toMins(e2) && toMins(e1) > toMins(s2);

// GET all schedules (with optional filters)
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.program)    filter.program    = req.query.program;
    if (req.query.department) filter.department = req.query.department;
    if (req.query.year)       filter.year       = req.query.year;
    if (req.query.section)    filter.section    = req.query.section;

    const schedules = await Schedule.find(filter)
      .populate("course",    "name code")
      .populate("faculty",   "name department")
      .populate("classroom", "name capacity location")
      .sort({ day: 1, startTime: 1 });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add schedule with conflict detection
router.post("/", async (req, res) => {
  const { course, faculty, classroom, day, startTime, endTime, program, department, year, section } = req.body;
  if (!course || !faculty || !classroom || !day || !startTime || !endTime)
    return res.status(400).json({ error: "All fields are required." });
  if (startTime >= endTime)
    return res.status(400).json({ error: "Start time must be before end time." });

  try {
    const existing = await Schedule.find({ day });
    for (const s of existing) {
      if (!overlaps(startTime, endTime, s.startTime, s.endTime)) continue;
      if (s.classroom.toString() === classroom)
        return res.status(409).json({ error: `⚠ Classroom conflict! Room is already booked on ${day} from ${s.startTime} to ${s.endTime}.` });
      if (s.faculty.toString() === faculty)
        return res.status(409).json({ error: `⚠ Faculty conflict! This faculty is already scheduled on ${day} from ${s.startTime} to ${s.endTime}.` });
    }

    const schedule = new Schedule({ course, faculty, classroom, day, startTime, endTime, program: program||"B.Tech", department: department||"", year: year||"", section: section||"" });
    await schedule.save();
    const populated = await Schedule.findById(schedule._id)
      .populate("course",    "name code")
      .populate("faculty",   "name department")
      .populate("classroom", "name capacity location");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ message: "Schedule deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;