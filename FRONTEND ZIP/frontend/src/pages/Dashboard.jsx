import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getStats, getSchedule } from "../api";

const SIDEBAR_ITEMS = [
  { label: "Dashboard",  path: "/dashboard",  icon: "⊞" },
  { label: "Classrooms", path: "/classrooms", icon: "▦" },
  { label: "Faculty",    path: "/faculty",    icon: "◎" },
  { label: "Courses",    path: "/courses",    icon: "◈" },
  { label: "Schedule",   path: "/schedule",   icon: "◫" },
  { label: "Students",   path: "/students",   icon: "◉" },
  { label: "Conflicts",  path: "/conflicts",  icon: "⚠" },
];

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats,    setStats]    = useState({ classrooms:0, faculty:0, courses:0, schedule:0, students:0, conflicts:0 });
  const [schedule, setSchedule] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [time,     setTime]     = useState(new Date());
  const today = DAYS[new Date().getDay()];

  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    Promise.all([getStats(), getSchedule()])
      .then(([s, sc]) => { setStats(s); setSchedule(sc.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayClasses = schedule
    .filter(s => s.day === today)
    .sort((a,b) => (a.startTime||"").localeCompare(b.startTime||""));

  const handleLogout = () => { localStorage.clear(); navigate("/login"); };
  const hour = time.getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#060910;font-family:'Plus Jakarta Sans',sans-serif;color:#e2e8f0;}
        .layout{display:flex;min-height:100vh;}

        .sidebar{width:240px;background:#080c14;border-right:1px solid rgba(255,255,255,0.06);display:flex;flex-direction:column;padding:0;flex-shrink:0;}
        .s-header{padding:24px 20px;border-bottom:1px solid rgba(255,255,255,0.06);}
        .s-logo{display:flex;align-items:center;gap:12px;}
        .logo-mark{width:38px;height:38px;background:linear-gradient(135deg,#1d4ed8,#3b82f6);border-radius:10px;display:flex;alignItems:center;justifyContent:center;fontSize:18px;color:#fff;flexShrink:0;boxShadow:0 4px 12px rgba(59,130,246,0.4);}
        .logo-text{font-family:'Outfit',sans-serif;font-size:17px;font-weight:700;color:#fff;}
        .logo-sub{font-size:10px;color:#64748b;letter-spacing:0.05em;text-transform:uppercase;margin-top:1px;}
        .s-nav{padding:16px 12px;flex:1;}
        .nav-label{font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.1em;padding:0 8px;margin-bottom:8px;margin-top:4px;}
        .nav-item{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;cursor:pointer;font-size:13.5px;font-weight:500;color:#64748b;transition:all 0.2s;margin-bottom:2px;position:relative;border:1px solid transparent;}
        .nav-item:hover{color:#f1f5f9;background:rgba(255,255,255,0.04);}
        .nav-item.active{color:#3b82f6;background:rgba(59,130,246,0.1);border-color:rgba(59,130,246,0.2);}
        .nav-item.active::before{content:'';position:absolute;left:0;top:20%;height:60%;width:3px;background:#3b82f6;border-radius:0 3px 3px 0;}
        .nav-item.conflict-nav{color:#ef4444 !important;}
        .nav-item.conflict-nav:hover{background:rgba(239,68,68,0.08) !important;}
        .nav-badge{margin-left:auto;font-size:10px;font-weight:700;padding:2px 7px;border-radius:10px;}
        .nav-badge.red{background:rgba(239,68,68,0.15);color:#ef4444;}
        .nav-badge.blue{background:rgba(59,130,246,0.15);color:#3b82f6;}
        .s-footer{padding:16px 12px;border-top:1px solid rgba(255,255,255,0.06);}
        .user-card{background:#0d1321;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;margin-bottom:10px;}
        .user-av{width:36px;height:36px;background:linear-gradient(135deg,#1d4ed8,#7c3aed);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;flex-shrink:0;}
        .online-dot{width:8px;height:8px;background:#10b981;border-radius:50%;margin-left:auto;flex-shrink:0;box-shadow:0 0 6px rgba(16,185,129,0.6);}
        .logout-btn{width:100%;padding:9px;background:transparent;border:1px solid rgba(239,68,68,0.2);color:#ef4444;border-radius:9px;cursor:pointer;font-size:12px;font-weight:600;transition:all 0.2s;font-family:'Plus Jakarta Sans',sans-serif;}
        .logout-btn:hover{background:rgba(239,68,68,0.08);}

        .main{flex:1;overflow-y:auto;}
        .topbar{display:flex;align-items:center;justify-content:space-between;padding:18px 36px;border-bottom:1px solid rgba(255,255,255,0.06);background:rgba(6,9,16,0.9);backdrop-filter:blur(12px);position:sticky;top:0;z-index:10;}
        .tb-title{font-family:'Outfit',sans-serif;font-size:20px;font-weight:700;color:#fff;}
        .tb-sub{font-size:12px;color:#64748b;margin-top:2px;}
        .tb-right{display:flex;align-items:center;gap:10px;}
        .time-box{background:#0d1321;border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:8px 16px;text-align:center;}
        .time-val{font-family:'Outfit',sans-serif;font-size:17px;font-weight:700;color:#3b82f6;letter-spacing:1px;}
        .time-lbl{font-size:10px;color:#64748b;margin-top:1px;}

        .content{padding:28px 36px;}

        /* Conflict alert banner */
        .conflict-alert{background:linear-gradient(135deg,rgba(239,68,68,0.12),rgba(220,38,38,0.08));border:1px solid rgba(239,68,68,0.3);border-radius:14px;padding:18px 22px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:all 0.2s;}
        .conflict-alert:hover{border-color:rgba(239,68,68,0.5);background:linear-gradient(135deg,rgba(239,68,68,0.16),rgba(220,38,38,0.1));}
        .ca-left{display:flex;align-items:center;gap:14px;}
        .ca-icon{width:44px;height:44px;background:rgba(239,68,68,0.15);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;animation:pulse 2s infinite;}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.3);}50%{box-shadow:0 0 0 8px rgba(239,68,68,0);}}
        .ca-title{font-family:'Outfit',sans-serif;font-size:16px;font-weight:700;color:#ef4444;}
        .ca-sub{font-size:12px;color:rgba(239,68,68,0.7);margin-top:2px;}
        .ca-btn{background:#ef4444;color:#fff;border:none;padding:9px 18px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;white-space:nowrap;}

        .no-conflict-banner{background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.2);border-radius:14px;padding:14px 20px;margin-bottom:24px;display:flex;align-items:center;gap:12px;font-size:13px;color:#10b981;font-weight:600;}

        /* Welcome */
        .welcome{background:linear-gradient(135deg,#0f2252,#1e3a8a,#1d4ed8);border-radius:18px;padding:26px 30px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;}
        .welcome::before{content:'';position:absolute;top:-40px;right:-40px;width:200px;height:200px;background:rgba(255,255,255,0.04);border-radius:50%;}
        .w-title{font-family:'Outfit',sans-serif;font-size:22px;font-weight:700;color:#fff;margin-bottom:6px;}
        .w-sub{font-size:13px;color:rgba(255,255,255,0.55);line-height:1.6;}
        .w-badge{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);color:#fff;padding:8px 16px;border-radius:20px;font-size:12px;font-weight:600;z-index:1;}

        /* Stats */
        .stats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:24px;}
        .stat-card{background:#0d1321;border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;cursor:pointer;transition:all 0.25s;}
        .stat-card:hover{transform:translateY(-4px);box-shadow:0 12px 32px rgba(0,0,0,0.4);}
        .stat-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;}
        .stat-ico{width:42px;height:42px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:18px;}
        .stat-num{font-family:'Outfit',sans-serif;font-size:32px;font-weight:800;color:#fff;line-height:1;margin-bottom:4px;}
        .stat-lbl{font-size:12px;color:#64748b;font-weight:500;}
        .stat-sub{font-size:11px;margin-top:8px;font-weight:600;}

        /* Two col */
        .two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px;}
        .section-card{background:#0d1321;border:1px solid rgba(255,255,255,0.06);border-radius:16px;overflow:hidden;}
        .card-hdr{padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:space-between;}
        .card-title{font-family:'Outfit',sans-serif;font-size:14px;font-weight:700;color:#fff;display:flex;align-items:center;gap:8px;}
        .card-badge{background:rgba(59,130,246,0.1);color:#3b82f6;padding:2px 9px;border-radius:20px;font-size:11px;font-weight:700;}
        .card-action{font-size:12px;color:#3b82f6;cursor:pointer;font-weight:600;}
        .card-action:hover{text-decoration:underline;}

        .sched-item{display:flex;align-items:center;gap:12px;padding:13px 20px;border-bottom:1px solid rgba(255,255,255,0.04);}
        .sched-item:last-child{border-bottom:none;}
        .sched-time{min-width:76px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.15);border-radius:8px;padding:5px 7px;text-align:center;}
        .sched-t{font-family:'Outfit',sans-serif;font-size:11px;font-weight:700;color:#3b82f6;line-height:1.3;}
        .sched-course{font-size:13px;font-weight:600;color:#fff;}
        .sched-meta{font-size:11px;color:#64748b;margin-top:2px;}
        .room-tag{background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.15);color:#10b981;padding:2px 9px;border-radius:20px;font-size:10px;font-weight:700;white-space:nowrap;margin-left:auto;}

        .quick-item{display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.04);cursor:pointer;transition:all 0.2s;}
        .quick-item:last-child{border-bottom:none;}
        .quick-item:hover{background:rgba(255,255,255,0.02);}
        .q-ico{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;}
        .q-label{font-size:13px;font-weight:600;color:#fff;}
        .q-sub{font-size:11px;color:#64748b;margin-top:1px;}
        .q-arr{margin-left:auto;color:#64748b;font-size:13px;transition:all 0.2s;}
        .quick-item:hover .q-arr{color:#f1f5f9;transform:translateX(3px);}

        .empty-state{padding:36px;text-align:center;color:#64748b;font-size:13px;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:none;}}
        .fu{animation:fadeUp 0.4s both;}
        .fu1{animation-delay:0.05s;} .fu2{animation-delay:0.1s;} .fu3{animation-delay:0.15s;} .fu4{animation-delay:0.2s;}
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="s-header">
            <div className="s-logo">
              <div style={{width:"38px",height:"38px",background:"linear-gradient(135deg,#1d4ed8,#3b82f6)",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"18px",color:"#fff",flexShrink:0,boxShadow:"0 4px 12px rgba(59,130,246,0.4)"}}>⊞</div>
              <div>
                <div className="logo-text">SmartSched</div>
                <div className="logo-sub">Classroom Scheduler</div>
              </div>
            </div>
          </div>
          <nav className="s-nav">
            <div className="nav-label">Navigation</div>
            {SIDEBAR_ITEMS.map(item => (
              <div key={item.path}
                className={`nav-item ${item.label==="Dashboard"?"active":""} ${item.label==="Conflicts"?"conflict-nav":""}`}
                onClick={() => navigate(item.path)}>
                <span style={{fontSize:"16px",width:"20px",textAlign:"center"}}>{item.icon}</span>
                <span>{item.label}</span>
                {item.label==="Conflicts" && stats.conflicts > 0 && (
                  <span className="nav-badge red">{stats.conflicts}</span>
                )}
                {item.label==="Dashboard" && <span className="nav-badge blue">Home</span>}
              </div>
            ))}
          </nav>
          <div className="s-footer">
            <div className="user-card">
              <div className="user-av">A</div>
              <div><div style={{fontSize:"13px",fontWeight:600,color:"#fff"}}>Admin</div><div style={{fontSize:"11px",color:"#64748b"}}>Administrator</div></div>
              <div className="online-dot"/>
            </div>
            <button className="logout-btn" onClick={handleLogout}>↩ Sign Out</button>
          </div>
        </aside>

        <div className="main">
          {/* Topbar */}
          <div className="topbar">
            <div>
              <div className="tb-title">Admin Dashboard</div>
              <div className="tb-sub">{new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div>
            </div>
            <div className="tb-right">
              <div className="time-box">
                <div className="time-val">{time.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</div>
                <div className="time-lbl">Live Time</div>
              </div>
            </div>
          </div>

          <div className="content">
            {/* Conflict Alert or Clear Banner */}
            {!loading && stats.conflicts > 0 ? (
              <div className="conflict-alert fu" onClick={() => navigate("/conflicts")}>
                <div className="ca-left">
                  <div className="ca-icon">⚠</div>
                  <div>
                    <div className="ca-title">⚠ {stats.conflicts} Scheduling Conflict{stats.conflicts!==1?"s":""} Detected!</div>
                    <div className="ca-sub">Classroom or faculty overlaps found in the schedule. Click to view and resolve.</div>
                  </div>
                </div>
                <button className="ca-btn">View Conflicts →</button>
              </div>
            ) : !loading && (
              <div className="no-conflict-banner fu">
                ✅ No scheduling conflicts detected — all schedules are clean!
              </div>
            )}

            {/* Welcome */}
            <div className="welcome fu fu1">
              <div>
                <div className="w-title">{greeting}, Admin! 👋</div>
                <div className="w-sub">
                  You have <strong style={{color:"#fff"}}>{todayClasses.length} class{todayClasses.length!==1?"es":""}</strong> today ({today}).
                  {stats.conflicts > 0 && <span style={{color:"#fca5a5"}}> &nbsp;⚠ {stats.conflicts} conflict{stats.conflicts!==1?"s":""} need attention.</span>}
                </div>
              </div>
              <div className="w-badge">Smart Classroom Scheduler</div>
            </div>

            {/* Stats */}
            <div className="stats-grid fu fu2">
              {[
                {icon:"▦",color:"#3b82f6",bg:"rgba(59,130,246,0.1)",val:stats.classrooms,lbl:"Classrooms",sub:"Total rooms",path:"/classrooms"},
                {icon:"◎",color:"#8b5cf6",bg:"rgba(139,92,246,0.1)",val:stats.faculty,lbl:"Faculty",sub:"Active members",path:"/faculty"},
                {icon:"◈",color:"#10b981",bg:"rgba(16,185,129,0.1)",val:stats.courses,lbl:"Courses",sub:"This semester",path:"/courses"},
                {icon:"◫",color:"#f59e0b",bg:"rgba(245,158,11,0.1)",val:stats.schedule,lbl:"Schedules",sub:"Active slots",path:"/schedule"},
                {icon:"◉",color:"#06b6d4",bg:"rgba(6,182,212,0.1)",val:stats.students,lbl:"Students",sub:"Enrolled",path:"/students"},
                {icon:"⚠",color:stats.conflicts>0?"#ef4444":"#10b981",bg:stats.conflicts>0?"rgba(239,68,68,0.1)":"rgba(16,185,129,0.1)",val:loading?"—":stats.conflicts,lbl:"Conflicts",sub:stats.conflicts>0?"Needs attention":"All clear!",path:"/conflicts"},
              ].map((s,i) => (
                <div className="stat-card" key={i} onClick={() => navigate(s.path)}>
                  <div className="stat-top">
                    <div className="stat-ico" style={{background:s.bg,color:s.color}}>{s.icon}</div>
                    <span style={{color:"#64748b",fontSize:"16px"}}>→</span>
                  </div>
                  <div className="stat-num">{loading?"—":s.val}</div>
                  <div className="stat-lbl">{s.lbl}</div>
                  <div className="stat-sub" style={{color:s.color}}>↑ {s.sub}</div>
                </div>
              ))}
            </div>

            {/* Two columns */}
            <div className="two-col fu fu3">
              {/* Today schedule */}
              <div className="section-card">
                <div className="card-hdr">
                  <div className="card-title">📅 Today's Classes <span className="card-badge">{todayClasses.length}</span></div>
                  <span className="card-action" onClick={() => navigate("/schedule")}>All →</span>
                </div>
                {loading ? <div className="empty-state">Loading...</div>
                  : todayClasses.length === 0
                    ? <div className="empty-state">🎉 No classes scheduled for {today}</div>
                    : todayClasses.map((s,i) => (
                      <div className="sched-item" key={i}>
                        <div className="sched-time">
                          <div className="sched-t">{s.startTime}</div>
                          <div style={{fontSize:"9px",color:"#64748b"}}>to</div>
                          <div className="sched-t">{s.endTime}</div>
                        </div>
                        <div style={{flex:1,minWidth:0}}>
                          <div className="sched-course">{s.course?.name||"—"}</div>
                          <div className="sched-meta">{s.faculty?.name||"—"}</div>
                        </div>
                        <div className="room-tag">{s.classroom?.name||"—"}</div>
                      </div>
                    ))
                }
              </div>

              {/* Quick actions */}
              <div className="section-card">
                <div className="card-hdr">
                  <div className="card-title">⚡ Quick Actions</div>
                </div>
                {[
                  {icon:"▦",color:"#3b82f6",bg:"rgba(59,130,246,0.1)",label:"Add Classroom",sub:"Register a new room",path:"/classrooms"},
                  {icon:"◎",color:"#8b5cf6",bg:"rgba(139,92,246,0.1)",label:"Add Faculty",sub:"Add a faculty member",path:"/faculty"},
                  {icon:"◈",color:"#10b981",bg:"rgba(16,185,129,0.1)",label:"Add Course",sub:"Create a new course",path:"/courses"},
                  {icon:"◫",color:"#f59e0b",bg:"rgba(245,158,11,0.1)",label:"New Schedule",sub:"Schedule a class slot",path:"/schedule"},
                  {icon:"⚠",color:"#ef4444",bg:"rgba(239,68,68,0.1)",label:"Check Conflicts",sub:"View all detected conflicts",path:"/conflicts"},
                ].map((q,i) => (
                  <div className="quick-item" key={i} onClick={() => navigate(q.path)}>
                    <div className="q-ico" style={{background:q.bg,color:q.color}}>{q.icon}</div>
                    <div><div className="q-label">{q.label}</div><div className="q-sub">{q.sub}</div></div>
                    <span className="q-arr">→</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}