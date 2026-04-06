const express  = require("express");
const mongoose = require("mongoose");
const router   = express.Router();

const FacultySchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  email:      { type: String, required: true, trim: true, lowercase: true },
  courses:    [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
}, { timestamps: true });

const Faculty = mongoose.models.Faculty || mongoose.model("Faculty", FacultySchema);

// GET all faculty
router.get("/", async (req, res) => {
  try {
    const faculty = await Faculty.find().sort({ name: 1 });
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add faculty
router.post("/", async (req, res) => {
  const { name, department, email } = req.body;
  if (!name || !department || !email)
    return res.status(400).json({ error: "Name, department and email are required." });
  try {
    const faculty = new Faculty({ name: name.trim(), department: department.trim(), email: email.trim().toLowerCase() });
    await faculty.save();
    res.status(201).json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update faculty
router.put("/:id", async (req, res) => {
  const { name, department, email } = req.body;
  try {
    const updated = await Faculty.findByIdAndUpdate(
      req.params.id,
      { name: name?.trim(), department: department?.trim(), email: email?.trim().toLowerCase() },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE faculty
router.delete("/:id", async (req, res) => {
  try {
    await Faculty.findByIdAndDelete(req.params.id);
    res.json({ message: "Faculty deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;