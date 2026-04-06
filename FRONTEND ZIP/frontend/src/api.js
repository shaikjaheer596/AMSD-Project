import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Classrooms ────────────────────────────────────────────────
export const getClassrooms   = ()         => api.get("/classrooms");
export const addClassroom    = (data)     => api.post("/classrooms", data);
export const updateClassroom = (id, data) => api.put(`/classrooms/${id}`, data);
export const deleteClassroom = (id)       => api.delete(`/classrooms/${id}`);

// ── Faculty ───────────────────────────────────────────────────
export const getFaculty    = ()         => api.get("/faculty");
export const addFaculty    = (data)     => api.post("/faculty", data);
export const updateFaculty = (id, data) => api.put(`/faculty/${id}`, data);
export const deleteFaculty = (id)       => api.delete(`/faculty/${id}`);

// ── Courses ───────────────────────────────────────────────────
export const getCourses   = ()         => api.get("/courses");
export const addCourse    = (data)     => api.post("/courses", data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data);
export const deleteCourse = (id)       => api.delete(`/courses/${id}`);

// ── Schedule ──────────────────────────────────────────────────
export const getSchedule    = ()     => api.get("/schedule");
export const addSchedule    = (data) => api.post("/schedule", data);
export const deleteSchedule = (id)   => api.delete(`/schedule/${id}`);

// ── Students ──────────────────────────────────────────────────
export const getStudents   = ()         => api.get("/students");
export const addStudent    = (data)     => api.post("/students", data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id)       => api.delete(`/students/${id}`);

// ── Conflicts ─────────────────────────────────────────────────
export const getConflicts = () => api.get("/conflicts");

// ── Stats ─────────────────────────────────────────────────────
export const getStats = async () => {
  const [classrooms, faculty, courses, schedule, students, conflicts] = await Promise.all([
    api.get("/classrooms"),
    api.get("/faculty"),
    api.get("/courses"),
    api.get("/schedule"),
    api.get("/students"),
    api.get("/conflicts"),
  ]);
  return {
    classrooms: classrooms.data.length,
    faculty:    faculty.data.length,
    courses:    courses.data.length,
    schedule:   schedule.data.length,
    students:   students.data.length,
    conflicts:  conflicts.data.total,
  };
};

export default api;