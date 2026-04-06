const express  = require("express");
const mongoose = require("mongoose");
const router   = express.Router();

const ClassroomSchema = new mongoose.Schema({
  name:     { type: String, required: true, unique: true },
  capacity: { type: Number, required: true },
  location: { type: String, default: "" },
}, { timestamps: true });

const Classroom = mongoose.models.Classroom || mongoose.model("Classroom", ClassroomSchema);

router.get("/", async (req, res) => {
  try { res.json(await Classroom.find().sort({ name: 1 })); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  const { name, capacity, location } = req.body;
  if (!name || !capacity) return res.status(400).json({ error: "Name and capacity are required." });
  try {
    const classroom = new Classroom({ name: name.trim(), capacity: Number(capacity), location: location || "" });
    await classroom.save();
    res.status(201).json(classroom);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Classroom name already exists." });
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { name, capacity, location } = req.body;
  try {
    const updated = await Classroom.findByIdAndUpdate(
      req.params.id,
      { name: name?.trim(), capacity: Number(capacity), location: location || "" },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Classroom name already exists." });
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try { await Classroom.findByIdAndDelete(req.params.id); res.json({ message: "Deleted." }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;