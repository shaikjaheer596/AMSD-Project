import { useState } from "react";
import { useNavigate } from "react-router-dom";

function StudentLogin() {
  const navigate = useNavigate();
  const [rollNo, setRollNo] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    // Placeholder — replace with real student auth when backend is ready
    await new Promise(r => setTimeout(r, 1000));
    if (rollNo && password) {
      navigate("/timetable");
    } else {
      setError("Please enter your Roll Number and Password.");
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #4a1070 0%, #8e44ad 100%)"
    }}>
      <div style={{
        background: "#fff", borderRadius: 16, padding: "40px 36px",
        width: 380, boxShadow: "0 8px 32px rgba(0,0,0,0.2)"
      }}>
        {/* Toggle */}
        <div style={{ display: "flex", marginBottom: 28, borderRadius: 8, overflow: "hidden", border: "1px solid #ddd" }}>
          <button
            onClick={() => navigate("/login")}
            style={{ flex: 1, padding: "10px 0", background: "#f5f5f5", color: "#555", border: "none", cursor: "pointer" }}>
            Admin
          </button>
          <button style={{ flex: 1, padding: "10px 0", background: "#4a1070", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer" }}>
            Student
          </button>
        </div>

        <h2 style={{ margin: "0 0 6px", color: "#4a1070", fontSize: 24 }}>Student Login</h2>
        <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>Smart Classroom Scheduler</p>

        <form onSubmit={handleLogin}>
          <label style={{ fontSize: 13, color: "#555", fontWeight: 600 }}>Roll Number</label>
          <input
            value={rollNo} onChange={e => setRollNo(e.target.value)}
            placeholder="e.g. CS2023001"
            style={{ width: "100%", padding: "10px 12px", margin: "6px 0 16px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15, boxSizing: "border-box" }}
          />

          <label style={{ fontSize: 13, color: "#555", fontWeight: 600 }}>Password</label>
          <div style={{ position: "relative", margin: "6px 0 8px" }}>
            <input
              type={showPass ? "text" : "password"}
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "10px 40px 10px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15, boxSizing: "border-box" }}
            />
            <span onClick={() => setShowPass(!showPass)}
              style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: 18, color: "#888" }}>
              {showPass ? "🙈" : "👁️"}
            </span>
          </div>

          {error && <p style={{ color: "#e74c3c", fontSize: 13, margin: "8px 0" }}>{error}</p>}

          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "12px 0", marginTop: 16,
            background: loading ? "#aaa" : "#4a1070", color: "#fff",
            border: "none", borderRadius: 8, fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer"
          }}>
            {loading ? "Logging in..." : "Login as Student"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default StudentLogin;