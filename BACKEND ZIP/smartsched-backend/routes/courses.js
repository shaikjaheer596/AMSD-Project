const express  = require("express");
const mongoose = require("mongoose");
const router   = express.Router();

const CourseSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  code:    { type: String, required: true, unique: true, uppercase: true },
  credits: { type: Number, default: 3, min: 1, max: 5 },
}, { timestamps: true });

const Course = mongoose.models.Course || mongoose.model("Course", CourseSchema);

router.get("/", async (req, res) => {
  try { res.json(await Course.find().sort({ code: 1 })); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  const { name, code, credits } = req.body;
  if (!name || !code) return res.status(400).json({ error: "Name and code are required." });
  try {
    const course = new Course({ name: name.trim(), code: code.trim().toUpperCase(), credits: credits || 3 });
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Course code already exists." });
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { name, code, credits } = req.body;
  try {
    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { name: name?.trim(), code: code?.trim().toUpperCase(), credits: Number(credits) },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Course code already exists." });
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try { await Course.findByIdAndDelete(req.params.id); res.json({ message: "Deleted." }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;