import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login            from "./pages/Login";
import Dashboard        from "./pages/Dashboard";
import Classrooms       from "./pages/Classrooms";
import Faculty          from "./pages/Faculty";
import Courses          from "./pages/Courses";
import Schedule         from "./pages/Schedule";
import Students         from "./pages/Students";
import Conflicts        from "./pages/Conflicts";
import StudentDashboard from "./pages/StudentDashboard";
import StudentTimetable from "./pages/StudentTimetable";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                  element={<Navigate to="/login" />} />
        <Route path="/login"             element={<Login />} />
        <Route path="/student-login"     element={<Navigate to="/login" />} />

        {/* Admin */}
        <Route path="/dashboard"         element={<Dashboard />} />
        <Route path="/classrooms"        element={<Classrooms />} />
        <Route path="/faculty"           element={<Faculty />} />
        <Route path="/courses"           element={<Courses />} />
        <Route path="/schedule"          element={<Schedule />} />
        <Route path="/students"          element={<Students />} />
        <Route path="/conflicts"         element={<Conflicts />} />

        {/* Student */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/timetable"         element={<StudentTimetable />} />

        <Route path="*"                  element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;