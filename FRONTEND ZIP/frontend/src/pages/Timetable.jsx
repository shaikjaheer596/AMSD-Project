import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DAYS  = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const TIMES = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"];

const SAMPLE = [
  { day:"Monday",    start:"08:00", end:"09:00", course:"Data Structures",   code:"CS301", faculty:"Dr. Patel",   room:"A-101", color:"#38bdf8" },
  { day:"Monday",    start:"10:00", end:"11:00", course:"Web Technologies",  code:"CS401", faculty:"Prof. Kumar", room:"C-301", color:"#34d399" },
  { day:"Monday",    start:"13:00", end:"14:00", course:"Machine Learning",  code:"CS501", faculty:"Dr. Singh",   room:"A-101", color:"#f87171", conflict:true },
  { day:"Tuesday",   start:"09:00", end:"10:00", course:"Linear Algebra",    code:"MA201", faculty:"Dr. Chen",    room:"B-204", color:"#a78bfa" },
  { day:"Tuesday",   start:"11:00", end:"13:00", course:"Operating Systems", code:"CS302", faculty:"Dr. Roy",     room:"D-102", color:"#fbbf24" },
  { day:"Wednesday", start:"08:00", end:"09:00", course:"Data Structures",   code:"CS301", faculty:"Dr. Patel",   room:"A-101", color:"#38bdf8" },
  { day:"Wednesday", start:"14:00", end:"15:00", course:"Web Technologies",  code:"CS401", faculty:"Prof. Kumar", room:"C-301", color:"#34d399" },
  { day:"Thursday",  start:"10:00", end:"11:00", course:"Machine Learning",  code:"CS501", faculty:"Dr. Singh",   room:"B-102", color:"#fb923c" },
  { day:"Thursday",  start:"13:00", end:"15:00", course:"Linear Algebra",    code:"MA201", faculty:"Dr. Chen",    room:"B-204", color:"#a78bfa" },
  { day:"Friday",    start:"09:00", end:"10:00", course:"Operating Systems", code:"CS302", faculty:"Dr. Roy",     room:"D-102", color:"#fbbf24" },
  { day:"Friday",    start:"11:00", end:"12:00", course:"Data Structures",   code:"CS301", faculty:"Dr. Patel",   room:"A-101", color:"#38bdf8" },
  { day:"Saturday",  start:"08:00", end:"10:00", course:"Web Technologies",  code:"CS401", faculty:"Prof. Kumar", room:"C-301", color:"#34d399" },
];

function timeToRow(t) {
  const [h,m] = t.split(":").map(Number);
  return (h - 8) * 2 + Math.floor(m/30);
}

export default function Timetable() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [viewDay, setViewDay]   = useState("All");

  const navItems = [
    { label:"Dashboard",  path:"/dashboard",  icon:"⊞" },
    { label:"Classrooms", path:"/classrooms", icon:"▦" },
    { label:"Faculty",    path:"/faculty",    icon:"◎" },
    { label:"Courses",    path:"/courses",    icon:"◈" },
    { label:"Schedule",   path:"/schedule",   icon:"◫" },
    { label:"Timetable",  path:"/timetable",  icon:"▤" },
  ];

  const visibleDays = viewDay === "All" ? DAYS : [viewDay];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        :root {
          --bg:#04070f; --surf:#0b1120; --surf2:#101828;
          --border:rgba(255,255,255,0.07); --text:#e2e8f8;
          --muted:#4a5568; --blue:#38bdf8; --green:#34d399;
          --red:#f87171; --purple:#a78bfa; --yellow:#fbbf24;
        }
        body { background:var(--bg); color:var(--text); font-family:'DM Sans',sans-serif; }
        .layout { display:flex; min-height:100vh; }
        .sidebar { width:230px; flex-shrink:0; background:var(--surf); border-right:1px solid var(--border); display:flex; flex-direction:column; padding:28px 16px; position:relative; }
        .sidebar::before { content:''; position:absolute; top:0; left:0; right:0; height:200px; background:radial-gradient(ellipse at top left,rgba(56,189,248,0.08),transparent); pointer-events:none; }
        .sidebar-logo { display:flex; align-items:center; gap:10px; font-family:'Syne',sans-serif; font-size:16px; font-weight:800; color:var(--blue); padding:4px 8px 28px; }
        .logo-box { width:34px; height:34px; border-radius:10px; background:linear-gradient(135deg,#1a6fa8,var(--blue)); display:flex; align-items:center; justify-content:center; font-size:17px; color:#fff; flex-shrink:0; }
        .sidebar-nav { display:flex; flex-direction:column; gap:4px; flex:1; }
        .nav-item { display:flex; align-items:center; gap:12px; padding:11px 12px; border-radius:11px; cursor:pointer; font-size:14px; font-weight:500; color:var(--muted); transition:all 0.2s; border:1px solid transparent; }
        .nav-item:hover { color:var(--text); background:rgba(255,255,255,0.05); }
        .nav-item.active { color:var(--blue); background:rgba(56,189,248,0.1); border-color:rgba(56,189,248,0.2); }
        .nav-icon { font-size:17px; width:22px; text-align:center; }
        .sidebar-user { display:flex; align-items:center; gap:10px; padding:14px 10px; margin-top:16px; background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:12px; }
        .user-avatar { width:34px; height:34px; border-radius:50%; flex-shrink:0; background:linear-gradient(135deg,var(--blue),var(--purple)); display:flex; align-items:center; justify-content:center; font-weight:700; font-size:14px; }
        .user-name { font-size:13px; font-weight:600; }
        .user-role { font-size:11px; color:var(--muted); }

        .main-content { flex:1; padding:32px 36px; overflow-y:auto; scrollbar-width:thin; scrollbar-color:rgba(255,255,255,0.08) transparent; }
        .page-title { font-family:'Syne',sans-serif; font-size:28px; font-weight:800; background:linear-gradient(90deg,#fff 20%,var(--blue)); -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:6px; }
        .page-sub { font-size:13px; color:var(--muted); margin-bottom:24px; }

        /* Filter bar */
        .filter-bar { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:24px; align-items:center; }
        .ftab { padding:8px 16px; border-radius:9px; font-size:13px; font-weight:600; cursor:pointer; border:1px solid var(--border); background:var(--surf); color:var(--muted); transition:all 0.18s; font-family:'DM Sans',sans-serif; }
        .ftab.active { background:rgba(56,189,248,0.12); color:var(--blue); border-color:rgba(56,189,248,0.3); }
        .ftab:hover:not(.active) { color:var(--text); }
        .legend { display:flex; gap:14px; margin-left:auto; flex-wrap:wrap; }
        .legend-item { display:flex; align-items:center; gap:6px; font-size:11px; color:var(--muted); }
        .legend-dot { width:8px; height:8px; border-radius:50%; }

        /* Timetable grid */
        .tt-wrap { background:var(--surf); border:1px solid var(--border); border-radius:18px; overflow:auto; animation:fadeUp 0.4s both; }
        .tt-grid { display:grid; min-width:900px; }
        .tt-header { display:grid; border-bottom:1px solid var(--border); }
        .tt-header-cell { padding:14px 12px; text-align:center; font-family:'Syne',sans-serif; font-size:12px; font-weight:800; color:var(--muted); text-transform:uppercase; letter-spacing:0.06em; border-right:1px solid var(--border); }
        .tt-header-cell:last-child { border-right:none; }
        .tt-header-cell.today { color:var(--blue); }
        .tt-body { display:grid; }
        .tt-row { display:grid; border-bottom:1px solid rgba(255,255,255,0.04); min-height:52px; position:relative; }
        .tt-row:last-child { border-bottom:none; }
        .tt-time-cell { padding:16px 12px 0; font-size:11px; color:var(--muted); font-variant-numeric:tabular-nums; font-weight:600; border-right:1px solid var(--border); }
        .tt-cell { border-right:1px solid rgba(255,255,255,0.04); position:relative; min-height:52px; }
        .tt-cell:last-child { border-right:none; }
        .tt-cell:hover { background:rgba(255,255,255,0.02); }

        /* Session block */
        .session-block {
          position:absolute; left:4px; right:4px; top:4px;
          border-radius:8px; padding:6px 8px; cursor:pointer;
          border:1px solid; transition:all 0.15s; z-index:2;
          overflow:hidden;
        }
        .session-block:hover { transform:scale(1.02); z-index:10; box-shadow:0 8px 24px rgba(0,0,0,0.4); }
        .session-block.conflict { animation:conflictPulse 2s ease-in-out infinite; }
        @keyframes conflictPulse { 0%,100%{box-shadow:0 0 0 0 rgba(248,113,113,0.4)} 50%{box-shadow:0 0 0 6px rgba(248,113,113,0)} }
        .sb-code    { font-size:9px; font-weight:800; letter-spacing:0.06em; opacity:0.8; margin-bottom:2px; }
        .sb-course  { font-size:11px; font-weight:700; line-height:1.3; }
        .sb-faculty { font-size:10px; opacity:0.7; margin-top:2px; }
        .sb-conflict-badge { display:inline-flex; align-items:center; gap:3px; font-size:9px; font-weight:800; background:rgba(248,113,113,0.3); padding:1px 5px; border-radius:4px; margin-top:3px; }

        /* Detail panel */
        .detail-panel { position:fixed; bottom:28px; right:28px; width:280px; background:var(--surf); border:1px solid var(--border); border-radius:16px; padding:20px; box-shadow:0 20px 60px rgba(0,0,0,0.5); z-index:100; animation:slideIn 0.25s ease; }
        .detail-close { position:absolute; top:12px; right:12px; background:none; border:none; color:var(--muted); cursor:pointer; font-size:18px; }
        .detail-close:hover { color:var(--text); }
        .detail-title { font-family:'Syne',sans-serif; font-size:15px; font-weight:800; margin-bottom:14px; padding-right:24px; }
        .detail-row { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
        .detail-icon { width:28px; height:28px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:13px; flex-shrink:0; }
        .detail-label { font-size:11px; color:var(--muted); }
        .detail-val   { font-size:13px; font-weight:600; margin-top:1px; }

        @keyframes fadeUp  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} }
        @keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:none} }
      `}</style>

      <div className="layout">
        <aside className="sidebar">
          <div className="sidebar-logo"><div className="logo-box">⊞</div>SmartSched</div>
          <nav className="sidebar-nav">
            {navItems.map(item => (
              <div key={item.path} className={`nav-item ${item.label==="Timetable"?"active":""}`} onClick={() => navigate(item.path)}>
                <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
              </div>
            ))}
          </nav>
          <div className="sidebar-user">
            <div className="user-avatar">A</div>
            <div><div className="user-name">Admin</div><div className="user-role">Administrator</div></div>
          </div>
        </aside>

        <div className="main-content">
          <div className="page-title">Weekly Timetable</div>
          <div className="page-sub">Visual overview of all scheduled sessions across the week.</div>

          <div className="filter-bar">
            {["All",...DAYS].map(d => (
              <button key={d} className={`ftab ${viewDay===d?"active":""}`} onClick={() => setViewDay(d)}>{d==="All"?"All Days":d}</button>
            ))}
            <div className="legend">
              <div className="legend-item"><div className="legend-dot" style={{background:"#38bdf8"}}/> Active</div>
              <div className="legend-item"><div className="legend-dot" style={{background:"#f87171"}}/> Conflict</div>
            </div>
          </div>

          <div className="tt-wrap">
            <div className="tt-grid">
              {/* Header */}
              <div className="tt-header" style={{gridTemplateColumns:`80px repeat(${visibleDays.length},1fr)`}}>
                <div className="tt-header-cell"/>
                {visibleDays.map(d => (
                  <div key={d} className="tt-header-cell" style={{color: d==="Monday"?"var(--blue)":undefined}}>{d}</div>
                ))}
              </div>

              {/* Time rows */}
              {TIMES.map(t => (
                <div key={t} className="tt-row" style={{gridTemplateColumns:`80px repeat(${visibleDays.length},1fr)`}}>
                  <div className="tt-time-cell">{t}</div>
                  {visibleDays.map(day => {
                    const session = SAMPLE.find(s => s.day===day && s.start===t);
                    return (
                      <div key={day} className="tt-cell">
                        {session && (
                          <div
                            className={`session-block ${session.conflict?"conflict":""}`}
                            style={{
                              background: session.color+"18",
                              borderColor: session.color+(session.conflict?"":"44"),
                              color: session.color,
                              height: `${(timeToRow(session.end)-timeToRow(session.start))*52-8}px`,
                            }}
                            onClick={() => setSelected(session)}
                          >
                            <div className="sb-code">{session.code}</div>
                            <div className="sb-course">{session.course}</div>
                            <div className="sb-faculty">{session.faculty}</div>
                            {session.conflict && <div className="sb-conflict-badge">⚠ CONFLICT</div>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="detail-panel">
          <button className="detail-close" onClick={() => setSelected(null)}>×</button>
          <div className="detail-title" style={{color:selected.color}}>{selected.course}</div>
          {[
            { icon:"◈", bg:selected.color+"18", color:selected.color, label:"Course Code", val:selected.code },
            { icon:"◎", bg:"rgba(167,139,250,0.12)", color:"#a78bfa", label:"Faculty", val:selected.faculty },
            { icon:"▦", bg:"rgba(56,189,248,0.12)",  color:"#38bdf8", label:"Room",    val:`Room ${selected.room}` },
            { icon:"◫", bg:"rgba(251,191,36,0.12)",  color:"#fbbf24", label:"Time",    val:`${selected.start} – ${selected.end}` },
            { icon:"⊞", bg:"rgba(52,211,153,0.12)",  color:"#34d399", label:"Day",     val:selected.day },
          ].map((r,i) => (
            <div key={i} className="detail-row">
              <div className="detail-icon" style={{background:r.bg,color:r.color}}>{r.icon}</div>
              <div><div className="detail-label">{r.label}</div><div className="detail-val">{r.val}</div></div>
            </div>
          ))}
          {selected.conflict && (
            <div style={{background:"rgba(248,113,113,0.1)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 12px",marginTop:6,color:"#f87171",fontSize:12,fontWeight:600}}>
              ⚠ This session has a scheduling conflict!
            </div>
          )}
        </div>
      )}
    </>
  );
}