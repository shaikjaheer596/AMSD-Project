const express  = require("express");
const bcrypt   = require("bcryptjs");
const mongoose = require("mongoose");
const router   = express.Router();

// Delete cached model to force fresh schema
delete mongoose.models.Student;
delete mongoose.modelSchemas?.Student;

const StudentSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  rollNo:     { type: String, required: true, unique: true },
  password:   { type: String, required: true },
  program:    { type: String, default: "B.Tech" },
  department: { type: String, default: "" },
  year:       { type: String, default: "" },
  section:    { type: String, default: "" },
}, { timestamps: true });

const Student = mongoose.model("Student", StudentSchema);

// GET all students
router.get("/", async (req, res) => {
  try {
    const students = await Student.find().select("-password").sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add student
router.post("/", async (req, res) => {
  const { name, rollNo, password, program, department, year, section } = req.body;
  if (!name || !rollNo || !password)
    return res.status(400).json({ error: "Name, roll number and password are required." });
  try {
    const hashed = await bcrypt.hash(password, 10);
    const student = new Student({
      name:       name.trim(),
      rollNo:     rollNo.trim().toUpperCase(),
      password:   hashed,
      program:    program    || "B.Tech",
      department: department || "",
      year:       year       || "",
      section:    section    || "",
    });
    await student.save();
    res.status(201).json({
      message: "Student added.",
      student: {
        name:       student.name,
        rollNo:     student.rollNo,
        program:    student.program,
        department: student.department,
        year:       student.year,
        section:    student.section,
      }
    });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Roll number already exists." });
    res.status(500).json({ error: err.message });
  }
});

// DELETE student
router.delete("/:id", async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;