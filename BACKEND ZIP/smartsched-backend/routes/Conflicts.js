const express  = require("express");
const mongoose = require("mongoose");
const router   = express.Router();

const toMins = (t) => {
  if (!t) return 0;
  const parts = t.split(":");
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
};

const overlaps = (s1, e1, s2, e2) => {
  return toMins(s1) < toMins(e2) && toMins(e1) > toMins(s2);
};

router.get("/", async (req, res) => {
  try {
    const db = mongoose.connection.db;

    // Get schedules
    const raw = await db.collection("schedules").find({}).toArray();

    // Try both collection name variants
    let courses    = await db.collection("courses").find({}).toArray();
    let faculties  = await db.collection("faculties").find({}).toArray();
    if (faculties.length === 0) faculties = await db.collection("faculty").find({}).toArray();
    let classrooms = await db.collection("classrooms").find({}).toArray();

    // Build lookup maps
    const courseMap    = {};
    const facultyMap   = {};
    const classroomMap = {};

    courses.forEach(c    => { courseMap[c._id.toString()]    = c.name || "Unknown Course"; });
    faculties.forEach(f  => { facultyMap[f._id.toString()]   = f.name || "Unknown Faculty"; });
    classrooms.forEach(r => { classroomMap[r._id.toString()] = r.name || "Unknown Room"; });

    // Build enriched schedules
    const schedules = raw.map(s => ({
      _id:         s._id.toString(),
      day:         s.day || "",
      startTime:   s.startTime || "00:00",
      endTime:     s.endTime   || "00:00",
      courseName:  courseMap[s.course?.toString()]    || s.course?.toString() || "Unknown",
      facultyName: facultyMap[s.faculty?.toString()]  || s.faculty?.toString() || "Unknown",
      roomName:    classroomMap[s.classroom?.toString()] || s.classroom?.toString() || "Unknown",
      facultyId:   s.faculty?.toString()   || "",
      classroomId: s.classroom?.toString() || "",
    }));

    const conflicts = [];

    for (let i = 0; i < schedules.length; i++) {
      for (let j = i + 1; j < schedules.length; j++) {
        const a = schedules[i];
        const b = schedules[j];

        if (!a.day || !b.day || a.day !== b.day) continue;
        if (!overlaps(a.startTime, a.endTime, b.startTime, b.endTime)) continue;

        // Classroom conflict
        if (a.classroomId && b.classroomId && a.classroomId === b.classroomId) {
          conflicts.push({
            type:     "Classroom",
            severity: "high",
            message:  `Room "${a.roomName}" is double-booked on ${a.day}`,
            day:      a.day,
            scheduleA: { course: a.courseName, faculty: a.facultyName, room: a.roomName, time: `${a.startTime} – ${a.endTime}` },
            scheduleB: { course: b.courseName, faculty: b.facultyName, room: b.roomName, time: `${b.startTime} – ${b.endTime}` },
          });
        }

        // Faculty conflict
        if (a.facultyId && b.facultyId && a.facultyId === b.facultyId) {
          conflicts.push({
            type:     "Faculty",
            severity: "high",
            message:  `${a.facultyName} is scheduled in two places on ${a.day}`,
            day:      a.day,
            scheduleA: { course: a.courseName, faculty: a.facultyName, room: a.roomName, time: `${a.startTime} – ${a.endTime}` },
            scheduleB: { course: b.courseName, faculty: b.facultyName, room: b.roomName, time: `${b.startTime} – ${b.endTime}` },
          });
        }
      }
    }

    res.json({ total: conflicts.length, conflicts });
  } catch (err) {
    console.error("Conflicts error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;