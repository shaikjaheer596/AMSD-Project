const express  = require("express");
const jwt      = require("jsonwebtoken");
const bcrypt   = require("bcryptjs");
const mongoose = require("mongoose");
const router   = express.Router();

const User = mongoose.models.User || mongoose.model("User", new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, unique: true, lowercase: true },
  password: { type: String, required: true },
  role:     { type: String, default: "admin" },
}, { timestamps: true }));

// Student schema must match students.js exactly
const Student = mongoose.models.Student || mongoose.model("Student", new mongoose.Schema({
  name:       { type: String, required: true },
  rollNo:     { type: String, required: true, unique: true },
  password:   { type: String, required: true },
  program:    { type: String, default: "B.Tech" },
  department: { type: String, default: "" },
  year:       { type: String, default: "" },
  section:    { type: String, default: "" },
}, { timestamps: true }));

const makeToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "admin123") {
    return res.json({ token: makeToken({ id: "admin", role: "admin" }), username: "admin", role: "admin" });
  }
  try {
    const user = await User.findOne({ email: username });
    if (!user) return res.status(401).json({ error: "Invalid credentials." });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials." });
    return res.json({ token: makeToken({ id: user._id, role: "admin" }), username: user.name, role: "admin" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "All fields required." });
  if (password.length < 6) return res.status(400).json({ error: "Password min 6 characters." });
  try {
    const hashed = await bcrypt.hash(password, 10);
    await new User({ name, email, password: hashed }).save();
    res.status(201).json({ message: "Admin created." });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Email already registered." });
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/student-login
router.post("/student-login", async (req, res) => {
  const { rollNo, password } = req.body;
  if (!rollNo || !password) return res.status(400).json({ error: "Roll number and password required." });
  try {
    const student = await Student.findOne({ rollNo: rollNo.toUpperCase() });
    if (!student) return res.status(401).json({ error: "Invalid roll number or password." });
    const ok = await bcrypt.compare(password, student.password);
    if (!ok) return res.status(401).json({ error: "Invalid roll number or password." });
    res.json({
      token: makeToken({ id: student._id, role: "student" }),
      student: {
        name:       student.name,
        rollNo:     student.rollNo,
        id:         student._id,
        program:    student.program,
        department: student.department,
        year:       student.year,
        section:    student.section,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/student-register
router.post("/student-register", async (req, res) => {
  const { name, rollNo, password } = req.body;
  if (!name || !rollNo || !password) return res.status(400).json({ error: "All fields required." });
  if (password.length < 6) return res.status(400).json({ error: "Password min 6 characters." });
  try {
    const hashed = await bcrypt.hash(password, 10);
    await new Student({ name, rollNo: rollNo.toUpperCase(), password: hashed }).save();
    res.status(201).json({ message: "Student registered." });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Roll number already registered." });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;