import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const student  = JSON.parse(localStorage.getItem("student") || "{}");
  const [schedule, setSchedule] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [today,    setToday]    = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token") || localStorage.getItem("role") !== "student") {
      navigate("/login");
      return;
    }
    const day = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()];
    setToday(day);
    api.get("/schedule").then(res => {
      setSchedule(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const todayClasses = schedule.filter(s => s.day === today);
  const totalClasses = schedule.length;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#04070f;font-family:'DM Sans',sans-serif;color:#e2e8f0;}

        .layout{display:flex;min-height:100vh;}

        /* Sidebar */
        .sidebar{width:220px;background:#080d1a;border-right:1px solid rgba(255,255,255,0.07);display:flex;flex-direction:column;padding:24px 0;flex-shrink:0;}
        .s-logo{display:flex;align-items:center;gap:10px;padding:0 20px 28px;font-family:'Syne',sans-serif;font-size:16px;font-weight:800;color:#fff;}
        .logo-box{width:32px;height:32px;background:linear-gradient(135deg,#5b3fa8,#a78bfa);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;flex-shrink:0;}
        .nav-item{display:flex;align-items:center;gap:10px;padding:11px 20px;cursor:pointer;font-size:14px;font-weight:500;color:rgba(255,255,255,0.4);transition:all 0.2s;border-left:2px solid transparent;}
        .nav-item:hover{color:rgba(255,255,255,0.8);background:rgba(255,255,255,0.04);}
        .nav-item.active{color:#a78bfa;background:rgba(167,139,250,0.08);border-left-color:#a78bfa;}
        .nav-icon{font-size:16px;width:20px;text-align:center;}
        .s-bottom{margin-top:auto;padding:20px;border-top:1px solid rgba(255,255,255,0.06);}
        .s-user{display:flex;align-items:center;gap:10px;}
        .avatar{width:36px;height:36px;background:linear-gradient(135deg,#5b3fa8,#a78bfa);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;flex-shrink:0;}
        .u-name{font-size:13px;font-weight:600;color:#fff;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .u-role{font-size:11px;color:rgba(255,255,255,0.35);}
        .logout-btn{width:100%;margin-top:12px;padding:8px;background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.2);color:#f87171;border-radius:8px;cursor:pointer;font-size:13px;font-weight:600;transition:all 0.2s;}
        .logout-btn:hover{background:rgba(248,113,113,0.2);}

        /* Main */
        .main{flex:1;padding:32px;overflow-y:auto;}
        .topbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;}
        .page-title{font-family:'Syne',sans-serif;font-size:28px;font-weight:800;color:#fff;}
        .page-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-top:3px;}
        .date-badge{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:8px 14px;font-size:13px;color:rgba(255,255,255,0.5);}

        /* Stats */
        .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:28px;}
        .stat-card{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:20px;display:flex;align-items:center;gap:14px;}
        .stat-icon{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;}
        .stat-val{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;color:#fff;line-height:1;}
        .stat-lbl{font-size:12px;color:rgba(255,255,255,0.4);margin-top:3px;}

        /* Welcome card */
        .welcome{background:linear-gradient(135deg,#1a1040,#2d1b69);border:1px solid rgba(167,139,250,0.2);border-radius:16px;padding:24px 28px;margin-bottom:28px;display:flex;align-items:center;justify-content:space-between;}
        .w-title{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:#fff;margin-bottom:6px;}
        .w-sub{font-size:14px;color:rgba(255,255,255,0.5);}
        .roll-badge{background:rgba(167,139,250,0.15);border:1px solid rgba(167,139,250,0.3);color:#a78bfa;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;}

        /* Schedule table */
        .section-title{font-family:'Syne',sans-serif;font-size:16px;font-weight:800;color:#fff;margin-bottom:14px;display:flex;align-items:center;gap:8px;}
        .badge-count{background:rgba(167,139,250,0.15);color:#a78bfa;padding:2px 10px;border-radius:20px;font-size:12px;}
        .table-wrap{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;}
        table{width:100%;border-collapse:collapse;}
        th{padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid rgba(255,255,255,0.06);}
        td{padding:13px 16px;font-size:14px;color:rgba(255,255,255,0.8);border-bottom:1px solid rgba(255,255,255,0.04);}
        tr:last-child td{border-bottom:none;}
        tr:hover td{background:rgba(255,255,255,0.02);}
        .day-pill{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;background:rgba(167,139,250,0.12);color:#a78bfa;}
        .time-text{color:#38bdf8;font-weight:600;font-size:13px;}
        .empty-state{text-align:center;padding:40px;color:rgba(255,255,255,0.25);font-size:14px;}
        .loader{text-align:center;padding:40px;color:rgba(255,255,255,0.3);}
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="s-logo">
            <div className="logo-box">◎</div>
            SmartSched
          </div>
          <nav>
            <div className="nav-item active"><span className="nav-icon">⊞</span>Dashboard</div>
            <div className="nav-item" onClick={() => navigate("/timetable")}><span className="nav-icon">◫</span>My Timetable</div>
          </nav>
          <div className="s-bottom">
            <div className="s-user">
              <div className="avatar">{student.name?.[0]?.toUpperCase() || "S"}</div>
              <div>
                <div className="u-name">{student.name || "Student"}</div>
                <div className="u-role">{student.rollNo || ""}</div>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          <div className="topbar">
            <div>
              <div className="page-title">Student Dashboard</div>
              <div className="page-sub">{new Date().toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</div>
            </div>
            <div className="date-badge">📅 {today}</div>
          </div>

          {/* Welcome */}
          <div className="welcome">
            <div>
              <div className="w-title">Welcome back, {student.name || "Student"}! 👋</div>
              <div className="w-sub">Here's your schedule overview for today.</div>
            </div>
            <div className="roll-badge">{student.rollNo || "—"}</div>
          </div>

          {/* Stats */}
          <div className="stats">
            <div className="stat-card">
              <div className="stat-icon" style={{background:"rgba(167,139,250,0.12)",color:"#a78bfa"}}>◫</div>
              <div>
                <div className="stat-val">{todayClasses.length}</div>
                <div className="stat-lbl">Classes Today</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{background:"rgba(56,189,248,0.12)",color:"#38bdf8"}}>◈</div>
              <div>
                <div className="stat-val">{totalClasses}</div>
                <div className="stat-lbl">Total Scheduled</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{background:"rgba(52,211,153,0.12)",color:"#34d399"}}>▦</div>
              <div>
                <div className="stat-val">{[...new Set(schedule.map(s=>s.day))].length}</div>
                <div className="stat-lbl">Active Days</div>
              </div>
            </div>
          </div>

          {/* Today's classes */}
          <div className="section-title">
            Today's Classes <span className="badge-count">{todayClasses.length}</span>
          </div>
          <div className="table-wrap">
            {loading ? (
              <div className="loader">Loading schedule...</div>
            ) : todayClasses.length === 0 ? (
              <div className="empty-state">🎉 No classes scheduled for today!</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Faculty</th>
                    <th>Room</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {todayClasses.map((s, i) => (
                    <tr key={i}>
                      <td>{s.course?.name || s.course || "—"}</td>
                      <td>{s.faculty?.name || s.faculty || "—"}</td>
                      <td>{s.classroom?.name || s.classroom || "—"}</td>
                      <td className="time-text">{s.startTime} – {s.endTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </>
  );
}