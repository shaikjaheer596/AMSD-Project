import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

export default function StudentTimetable() {
  const navigate = useNavigate();
  const student  = JSON.parse(localStorage.getItem("student") || "{}");
  const [schedule,  setSchedule]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [activeDay, setActiveDay] = useState("Monday");

  useEffect(() => {
    if (!localStorage.getItem("token") || localStorage.getItem("role") !== "student") {
      navigate("/login"); return;
    }
    const day = DAYS[new Date().getDay() - 1] || "Monday";
    setActiveDay(day);

    // Fetch schedule filtered by student's profile
    const params = new URLSearchParams();
    if (student.program)    params.append("program",    student.program);
    if (student.department) params.append("department", student.department);
    if (student.year)       params.append("year",       student.year);
    if (student.section)    params.append("section",    student.section);

    api.get(`/schedule?${params.toString()}`)
      .then(res => { setSchedule(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = () => { localStorage.clear(); navigate("/login"); };
  const daySchedule = schedule.filter(s => s.day === activeDay)
    .sort((a,b) => (a.startTime||"").localeCompare(b.startTime||""));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#04070f;font-family:'DM Sans',sans-serif;color:#e2e8f0;}
        .layout{display:flex;min-height:100vh;}
        .sidebar{width:220px;background:#080d1a;border-right:1px solid rgba(255,255,255,0.07);display:flex;flex-direction:column;padding:24px 16px;flex-shrink:0;}
        .s-logo{display:flex;align-items:center;gap:10px;padding:4px 8px 28px;font-family:'Syne',sans-serif;font-size:16px;font-weight:800;color:#a78bfa;}
        .logo-box{width:32px;height:32px;background:linear-gradient(135deg,#5b3fa8,#a78bfa);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;flex-shrink:0;}
        .nav-item{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:10px;cursor:pointer;font-size:14px;font-weight:500;color:rgba(255,255,255,0.4);transition:all 0.2s;margin-bottom:2px;}
        .nav-item:hover{color:rgba(255,255,255,0.8);background:rgba(255,255,255,0.04);}
        .nav-item.active{color:#a78bfa;background:rgba(167,139,250,0.1);}
        .s-bottom{margin-top:auto;padding-top:16px;border-top:1px solid rgba(255,255,255,0.06);}

        /* Profile card */
        .profile-card{background:rgba(167,139,250,0.06);border:1px solid rgba(167,139,250,0.15);border-radius:12px;padding:14px;margin-bottom:12px;}
        .prof-name{font-size:13px;font-weight:700;color:#fff;margin-bottom:8px;}
        .prof-tag{display:inline-block;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:700;background:rgba(167,139,250,0.12);color:#a78bfa;margin:2px;}

        .logout-btn{width:100%;padding:8px;background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.2);color:#f87171;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;}

        .main{flex:1;padding:32px;overflow-y:auto;}
        .page-title{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;color:#fff;margin-bottom:4px;}
        .page-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-bottom:8px;}

        /* Student info banner */
        .info-banner{background:linear-gradient(135deg,rgba(139,92,246,0.12),rgba(167,139,250,0.06));border:1px solid rgba(167,139,250,0.2);border-radius:14px;padding:16px 20px;margin-bottom:20px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;}
        .info-item{display:flex;flex-direction:column;gap:2px;}
        .info-label{font-size:10px;font-weight:700;color:rgba(255,255,255,0.3);text-transform:uppercase;letter-spacing:0.06em;}
        .info-val{font-size:14px;font-weight:600;color:#fff;}
        .info-divider{width:1px;height:36px;background:rgba(255,255,255,0.08);}

        /* Day tabs */
        .day-tabs{display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap;}
        .day-tab{padding:8px 16px;border-radius:20px;border:1px solid rgba(255,255,255,0.08);background:transparent;color:rgba(255,255,255,0.4);font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:'DM Sans',sans-serif;}
        .day-tab:hover{color:rgba(255,255,255,0.7);}
        .day-tab.active{background:linear-gradient(135deg,#5b3fa8,#a78bfa);border-color:transparent;color:#fff;box-shadow:0 4px 14px rgba(167,139,250,0.3);}
        .day-tab.today{border-color:rgba(167,139,250,0.4);color:#a78bfa;}

        /* Class cards */
        .classes{display:flex;flex-direction:column;gap:12px;}
        .class-card{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:18px 20px;display:flex;align-items:center;gap:16px;transition:border-color 0.2s;}
        .class-card:hover{border-color:rgba(167,139,250,0.2);}
        .time-block{min-width:88px;text-align:center;}
        .time-v{font-family:'Syne',sans-serif;font-size:13px;font-weight:800;color:#a78bfa;}
        .time-sep{font-size:10px;color:rgba(255,255,255,0.3);margin:2px 0;}
        .divider{width:1px;height:48px;background:rgba(255,255,255,0.07);}
        .class-info{flex:1;}
        .class-name{font-family:'Syne',sans-serif;font-size:15px;font-weight:800;color:#fff;margin-bottom:4px;}
        .class-meta{display:flex;gap:14px;flex-wrap:wrap;}
        .meta{display:flex;align-items:center;gap:5px;font-size:12px;color:rgba(255,255,255,0.45);}
        .room-badge{padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;background:rgba(56,189,248,0.1);color:#38bdf8;}

        .empty-state{text-align:center;padding:60px;color:rgba(255,255,255,0.25);}
        .empty-icon{font-size:48px;margin-bottom:12px;}
        .loader{text-align:center;padding:60px;color:rgba(255,255,255,0.3);}

        /* No filter warning */
        .no-filter-warn{background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.2);border-radius:12px;padding:14px 18px;margin-bottom:20px;font-size:13px;color:#f59e0b;}
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="s-logo"><div className="logo-box">◎</div>SmartSched</div>
          <nav>
            <div className="nav-item" onClick={() => navigate("/student-dashboard")}>⊞ Dashboard</div>
            <div className="nav-item active">◫ My Timetable</div>
          </nav>
          <div className="s-bottom">
            <div className="profile-card">
              <div className="prof-name">{student.name || "Student"}</div>
              {student.rollNo    && <span className="prof-tag">{student.rollNo}</span>}
              {student.program   && <span className="prof-tag">{student.program}</span>}
              {student.department&& <span className="prof-tag">{student.department}</span>}
              {student.year      && <span className="prof-tag">{student.year}</span>}
              {student.section   && <span className="prof-tag">Sec {student.section}</span>}
            </div>
            <button className="logout-btn" onClick={handleLogout}>↩ Logout</button>
          </div>
        </aside>

        <main className="main">
          <div className="page-title">My Timetable</div>
          <div className="page-sub">Your personalized class schedule</div>

          {/* Student info banner */}
          <div className="info-banner">
            <div className="info-item">
              <div className="info-label">Program</div>
              <div className="info-val">{student.program || "—"}</div>
            </div>
            <div className="info-divider"/>
            <div className="info-item">
              <div className="info-label">Department</div>
              <div className="info-val">{student.department || "—"}</div>
            </div>
            <div className="info-divider"/>
            <div className="info-item">
              <div className="info-label">Year</div>
              <div className="info-val">{student.year || "—"}</div>
            </div>
            <div className="info-divider"/>
            <div className="info-item">
              <div className="info-label">Section</div>
              <div className="info-val">{student.section ? `Section ${student.section}` : "—"}</div>
            </div>
            <div className="info-divider"/>
            <div className="info-item">
              <div className="info-label">Total Classes</div>
              <div className="info-val">{schedule.length}</div>
            </div>
          </div>

          {/* Warning if no profile set */}
          {!student.department && !student.year && (
            <div className="no-filter-warn">
              ⚠ Your profile has no department or year set. Showing all schedules. Contact admin to update your profile.
            </div>
          )}

          {/* Day tabs */}
          <div className="day-tabs">
            {DAYS.map(day => {
              const today = DAYS[new Date().getDay()-1];
              const count = schedule.filter(s=>s.day===day).length;
              return (
                <button key={day}
                  className={`day-tab ${activeDay===day?"active":""} ${day===today&&activeDay!==day?"today":""}`}
                  onClick={() => setActiveDay(day)}>
                  {day.slice(0,3)} {count>0&&`(${count})`}
                </button>
              );
            })}
          </div>

          {/* Classes */}
          {loading ? (
            <div className="loader">Loading your timetable...</div>
          ) : daySchedule.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎉</div>
              <div>No classes on {activeDay}</div>
            </div>
          ) : (
            <div className="classes">
              {daySchedule.map((s,i) => (
                <div className="class-card" key={i}>
                  <div className="time-block">
                    <div className="time-v">{s.startTime}</div>
                    <div className="time-sep">to</div>
                    <div className="time-v">{s.endTime}</div>
                  </div>
                  <div className="divider"/>
                  <div className="class-info">
                    <div className="class-name">{s.course?.name || "—"}</div>
                    <div className="class-meta">
                      <span className="meta">◎ {s.faculty?.name || "—"}</span>
                      <span className="meta">▦ {s.classroom?.name || "—"}</span>
                      {s.section && <span className="meta">Section {s.section}</span>}
                    </div>
                  </div>
                  <div className="room-badge">{s.classroom?.name || "Room"}</div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}