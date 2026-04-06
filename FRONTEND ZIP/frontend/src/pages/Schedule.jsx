import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getSchedule, addSchedule, deleteSchedule, getClassrooms, getFaculty, getCourses } from "../api";

const SIDEBAR_ITEMS = [
  { label: "Dashboard",  path: "/dashboard",  icon: "⊞" },
  { label: "Classrooms", path: "/classrooms", icon: "▦" },
  { label: "Faculty",    path: "/faculty",    icon: "◎" },
  { label: "Courses",    path: "/courses",    icon: "◈" },
  { label: "Schedule",   path: "/schedule",   icon: "◫" },
  { label: "Students",   path: "/students",   icon: "◉" },
  { label: "Conflicts",  path: "/conflicts",  icon: "⚠" },
];

const DAYS        = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const PROGRAMS    = ["B.Tech","Pharmacy","MCA","MBA","M.Tech"];
const DEPARTMENTS = ["CSE","ECE","EEE","MECH","CIVIL","IT","Pharmacy","MCA","MBA"];
const YEARS       = ["1st Year","2nd Year","3rd Year","4th Year"];
const SECTIONS    = ["A","B","C","D"];

function Sidebar({ active }) {
  const navigate = useNavigate();
  return (
    <aside style={{width:"230px",background:"#080d1a",borderRight:"1px solid rgba(255,255,255,0.07)",display:"flex",flexDirection:"column",padding:"24px 16px",flexShrink:0}}>
      <div style={{display:"flex",alignItems:"center",gap:"10px",padding:"4px 8px 28px",fontFamily:"'Syne',sans-serif",fontSize:"16px",fontWeight:800,color:"#38bdf8"}}>
        <div style={{width:"34px",height:"34px",background:"linear-gradient(135deg,#1a6fa8,#38bdf8)",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"17px",color:"#fff",flexShrink:0}}>⊞</div>
        SmartSched
      </div>
      <nav style={{display:"flex",flexDirection:"column",gap:"3px",flex:1}}>
        {SIDEBAR_ITEMS.map(item => (
          <div key={item.path} onClick={() => navigate(item.path)}
            style={{display:"flex",alignItems:"center",gap:"12px",padding:"11px 12px",borderRadius:"11px",cursor:"pointer",fontSize:"14px",fontWeight:500,transition:"all 0.2s",border:active===item.label?"1px solid rgba(56,189,248,0.2)":"1px solid transparent",color:active===item.label?"#38bdf8":"rgba(255,255,255,0.4)",background:active===item.label?"rgba(56,189,248,0.1)":"transparent"}}>
            <span style={{fontSize:"17px",width:"22px",textAlign:"center"}}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>
      <div style={{marginTop:"auto",display:"flex",alignItems:"center",gap:"10px",padding:"12px 10px",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"12px"}}>
        <div style={{width:"34px",height:"34px",borderRadius:"50%",background:"linear-gradient(135deg,#38bdf8,#a78bfa)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:"14px",color:"#fff",flexShrink:0}}>A</div>
        <div><div style={{fontSize:"13px",fontWeight:600,color:"#fff"}}>Admin</div><div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)"}}>Administrator</div></div>
      </div>
    </aside>
  );
}

export default function Schedule() {
  const navigate = useNavigate();
  const [schedules,  setSchedules]  = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [faculty,    setFaculty]    = useState([]);
  const [courses,    setCourses]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [adding,     setAdding]     = useState(false);
  const [toast,      setToast]      = useState(null);
  const [confirmId,  setConfirmId]  = useState(null);
  const [conflict,   setConflict]   = useState("");

  const [course,     setCourse]     = useState("");
  const [fac,        setFac]        = useState("");
  const [classroom,  setClassroom]  = useState("");
  const [day,        setDay]        = useState("Monday");
  const [startTime,  setStartTime]  = useState("");
  const [endTime,    setEndTime]    = useState("");
  const [program,    setProgram]    = useState("B.Tech");
  const [department, setDepartment] = useState("CSE");
  const [year,       setYear]       = useState("1st Year");
  const [section,    setSection]    = useState("A");

  const [search,    setSearch]    = useState("");
  const [filterDay, setFilterDay] = useState("All");

  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sc,cl,fa,co] = await Promise.all([getSchedule(),getClassrooms(),getFaculty(),getCourses()]);
      setSchedules(sc.data); setClassrooms(cl.data); setFaculty(fa.data); setCourses(co.data);
    } catch { showToast("Failed to load.", "error"); }
    finally { setLoading(false); }
  };

  const showToast = (msg, type="success") => setToast({ msg, type });

  const handleAdd = async (e) => {
    e.preventDefault();
    setConflict("");
    if (!course||!fac||!classroom||!day||!startTime||!endTime) { showToast("All fields required.","error"); return; }
    setAdding(true);
    try {
      await addSchedule({ course, faculty:fac, classroom, day, startTime, endTime, program, department, year, section });
      showToast("Schedule added!");
      setCourse(""); setFac(""); setClassroom(""); setDay("Monday"); setStartTime(""); setEndTime("");
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to add.";
      if (msg.includes("conflict")||msg.includes("⚠")) setConflict(msg);
      else showToast(msg,"error");
    } finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteSchedule(id); fetchAll(); showToast("Deleted."); }
    catch { showToast("Delete failed.","error"); }
    finally { setConfirmId(null); }
  };

  const filtered = schedules.filter(s => {
    const matchDay = filterDay==="All"||s.day===filterDay;
    const q = search.toLowerCase();
    const matchSearch = !q||
      (s.course?.name||"").toLowerCase().includes(q)||
      (s.faculty?.name||"").toLowerCase().includes(q)||
      (s.classroom?.name||"").toLowerCase().includes(q)||
      (s.department||"").toLowerCase().includes(q)||
      (s.year||"").toLowerCase().includes(q);
    return matchDay&&matchSearch;
  }).sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||(a.startTime||"").localeCompare(b.startTime||""));

  const exportPDF = () => {
    const rows = filtered.map(s=>`<tr><td>${s.day}</td><td>${s.course?.name||""}</td><td>${s.faculty?.name||""}</td><td>${s.classroom?.name||""}</td><td>${s.startTime}-${s.endTime}</td><td>${s.program||""}</td><td>${s.department||""}</td><td>${s.year||""}</td><td>${s.section||""}</td></tr>`).join("");
    const html=`<html><head><title>Timetable</title><style>body{font-family:Arial;padding:24px;}h1{font-size:20px;}table{width:100%;border-collapse:collapse;font-size:12px;}th{background:#1e3a5f;color:white;padding:8px;}td{padding:7px;border-bottom:1px solid #e2e8f0;}tr:nth-child(even) td{background:#f8fafc;}</style></head><body><h1>SmartSched Timetable - ${new Date().toLocaleDateString()}</h1><table><thead><tr><th>Day</th><th>Course</th><th>Faculty</th><th>Room</th><th>Time</th><th>Program</th><th>Dept</th><th>Year</th><th>Section</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const w=window.open("","_blank"); w.document.write(html); w.document.close(); w.print();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#04070f;font-family:'DM Sans',sans-serif;color:#e2e8f0;}
        .layout{display:flex;min-height:100vh;}
        .main{flex:1;padding:32px 36px;overflow-y:auto;}
        .page-title{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;background:linear-gradient(90deg,#fff 20%,#38bdf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
        .page-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-top:4px;margin-bottom:20px;}
        .add-form{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:16px;padding:20px 24px;margin-bottom:20px;}
        .form-title{font-family:'Syne',sans-serif;font-size:14px;font-weight:800;color:#fff;margin-bottom:14px;}
        .form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-bottom:12px;}
        .form-group{display:flex;flex-direction:column;gap:4px;}
        .form-label{font-size:10px;font-weight:700;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.05em;}
        .form-input,.form-select{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#fff;padding:9px 11px;border-radius:8px;font-size:13px;font-family:'DM Sans',sans-serif;outline:none;transition:all 0.2s;width:100%;}
        .form-input:focus,.form-select:focus{border-color:rgba(56,189,248,0.5);background:rgba(56,189,248,0.05);}
        .form-select option{background:#0b1120;}
        .section-divider{font-size:10px;font-weight:700;color:rgba(56,189,248,0.6);text-transform:uppercase;letter-spacing:0.08em;margin:10px 0 6px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.06);}
        .add-btn{padding:9px 20px;background:linear-gradient(135deg,#1a6fa8,#38bdf8);color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;transition:all 0.2s;font-family:'Syne',sans-serif;}
        .add-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 4px 14px rgba(56,189,248,0.3);}
        .add-btn:disabled{opacity:0.5;cursor:not-allowed;}
        .conflict-box{background:rgba(239,68,68,0.08);border:2px solid rgba(239,68,68,0.3);border-radius:10px;padding:12px 16px;margin-bottom:12px;font-size:13px;color:#ef4444;font-weight:600;animation:shake 0.4s;}
        @keyframes shake{0%,100%{transform:translateX(0);}25%{transform:translateX(-6px);}75%{transform:translateX(6px);}}
        .toolbar{display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap;align-items:center;}
        .search-inp{flex:1;min-width:200px;background:#0b1120;border:1px solid rgba(255,255,255,0.07);color:#fff;padding:9px 14px;border-radius:10px;font-size:13px;font-family:'DM Sans',sans-serif;outline:none;}
        .search-inp::placeholder{color:rgba(255,255,255,0.2);}
        .day-filter{display:flex;gap:6px;flex-wrap:wrap;}
        .day-btn{padding:7px 12px;border-radius:20px;border:1px solid rgba(255,255,255,0.08);background:transparent;color:rgba(255,255,255,0.4);font-size:11px;font-weight:600;cursor:pointer;transition:all 0.2s;font-family:'DM Sans',sans-serif;}
        .day-btn.active{background:rgba(56,189,248,0.15);border-color:rgba(56,189,248,0.3);color:#38bdf8;}
        .pdf-btn{padding:8px 16px;background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.25);color:#34d399;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;}
        .table-wrap{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;}
        .count-bar{padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;color:rgba(255,255,255,0.35);display:flex;justify-content:space-between;}
        .count-bar strong{color:#38bdf8;}
        table{width:100%;border-collapse:collapse;}
        th{padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:rgba(255,255,255,0.3);text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid rgba(255,255,255,0.06);}
        td{padding:11px 14px;font-size:13px;color:rgba(255,255,255,0.8);border-bottom:1px solid rgba(255,255,255,0.04);}
        tr:last-child td{border-bottom:none;}
        tr:hover td{background:rgba(255,255,255,0.02);}
        .day-pill{display:inline-block;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:700;background:rgba(56,189,248,0.1);color:#38bdf8;}
        .time-val{color:#38bdf8;font-weight:600;font-size:12px;}
        .tag{display:inline-block;padding:1px 7px;border-radius:20px;font-size:10px;font-weight:700;}
        .tag-prog{background:rgba(167,139,250,0.1);color:#a78bfa;}
        .tag-dept{background:rgba(56,189,248,0.1);color:#38bdf8;}
        .tag-year{background:rgba(52,211,153,0.1);color:#34d399;}
        .tag-sec{background:rgba(245,158,11,0.1);color:#f59e0b;}
        .del-btn{padding:4px 10px;border-radius:7px;border:1px solid rgba(248,113,113,0.2);background:rgba(248,113,113,0.08);color:#f87171;cursor:pointer;font-size:11px;font-weight:600;}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:100;}
        .modal{background:#0d1526;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:28px;width:320px;text-align:center;}
        .modal-title{font-family:'Syne',sans-serif;font-size:16px;font-weight:800;color:#fff;margin-bottom:8px;}
        .modal-sub{font-size:12px;color:rgba(255,255,255,0.4);margin-bottom:18px;}
        .modal-btns{display:flex;gap:10px;justify-content:center;}
        .btn-cancel{padding:8px 18px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);background:transparent;color:rgba(255,255,255,0.5);cursor:pointer;font-size:13px;}
        .btn-confirm{padding:8px 18px;border-radius:8px;border:none;background:linear-gradient(135deg,#dc2626,#f87171);color:#fff;cursor:pointer;font-size:13px;font-weight:700;}
        .toast{position:fixed;bottom:24px;right:24px;padding:11px 16px;border-radius:10px;font-size:13px;font-weight:500;z-index:200;animation:fadeIn 0.3s;}
        .toast-success{background:#0d2e1a;border:1px solid rgba(52,211,153,0.3);color:#34d399;}
        .toast-error{background:#2e0d0d;border:1px solid rgba(248,113,113,0.3);color:#f87171;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        .empty{text-align:center;padding:40px;color:rgba(255,255,255,0.25);font-size:13px;}
        .loader{text-align:center;padding:36px;color:rgba(255,255,255,0.3);}
      `}</style>

      <div className="layout">
        <Sidebar active="Schedule"/>
        <main className="main">
          <div className="page-title">Schedule Management</div>
          <div className="page-sub">Create timetables for each program, department, year and section.</div>

          <form className="add-form" onSubmit={handleAdd}>
            <div className="form-title">➕ Add New Schedule</div>
            {conflict && <div className="conflict-box">⚠ {conflict}</div>}

            <div className="section-divider">📚 Class Details</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Course *</label>
                <select className="form-select" value={course} onChange={e=>setCourse(e.target.value)}>
                  <option value="">Select course</option>
                  {courses.map(c=><option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Faculty *</label>
                <select className="form-select" value={fac} onChange={e=>setFac(e.target.value)}>
                  <option value="">Select faculty</option>
                  {faculty.map(f=><option key={f._id} value={f._id}>{f.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Classroom *</label>
                <select className="form-select" value={classroom} onChange={e=>setClassroom(e.target.value)}>
                  <option value="">Select room</option>
                  {classrooms.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Day *</label>
                <select className="form-select" value={day} onChange={e=>setDay(e.target.value)}>
                  {DAYS.map(d=><option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Start Time *</label>
                <input className="form-input" type="time" value={startTime} onChange={e=>setStartTime(e.target.value)}/>
              </div>
              <div className="form-group">
                <label className="form-label">End Time *</label>
                <input className="form-input" type="time" value={endTime} onChange={e=>setEndTime(e.target.value)}/>
              </div>
            </div>

            <div className="section-divider">🎓 Assign To</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Program</label>
                <select className="form-select" value={program} onChange={e=>setProgram(e.target.value)}>
                  {PROGRAMS.map(p=><option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-select" value={department} onChange={e=>setDepartment(e.target.value)}>
                  {DEPARTMENTS.map(d=><option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select className="form-select" value={year} onChange={e=>setYear(e.target.value)}>
                  {YEARS.map(y=><option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Section</label>
                <select className="form-select" value={section} onChange={e=>setSection(e.target.value)}>
                  {SECTIONS.map(s=><option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
            </div>

            <button className="add-btn" type="submit" disabled={adding}>{adding?"Adding...":"Add Schedule"}</button>
          </form>

          {/* Toolbar */}
          <div className="toolbar">
            <input className="search-inp" placeholder="🔍 Search course, faculty, dept, year..." value={search} onChange={e=>setSearch(e.target.value)}/>
            <div className="day-filter">
              {["All",...DAYS].map(d=>(
                <button key={d} className={`day-btn ${filterDay===d?"active":""}`} onClick={()=>setFilterDay(d)}>
                  {d==="All"?"All":d.slice(0,3)}
                </button>
              ))}
            </div>
            <button className="pdf-btn" onClick={exportPDF}>📄 PDF</button>
          </div>

          {/* Table */}
          <div className="table-wrap">
            <div className="count-bar">
              <span>Showing <strong>{filtered.length}</strong> of {schedules.length}</span>
            </div>
            {loading ? <div className="loader">Loading...</div>
              : filtered.length===0 ? <div className="empty">No schedules found.</div>
              : (
                <table>
                  <thead>
                    <tr><th>Day</th><th>Course</th><th>Faculty</th><th>Room</th><th>Time</th><th>Program</th><th>Dept</th><th>Year</th><th>Sec</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {filtered.map((s,i)=>(
                      <tr key={s._id||i}>
                        <td><span className="day-pill">{s.day}</span></td>
                        <td style={{fontWeight:600,color:"#fff"}}>{s.course?.name||"—"}</td>
                        <td>{s.faculty?.name||"—"}</td>
                        <td>{s.classroom?.name||"—"}</td>
                        <td className="time-val">{s.startTime} – {s.endTime}</td>
                        <td><span className="tag tag-prog">{s.program||"—"}</span></td>
                        <td><span className="tag tag-dept">{s.department||"—"}</span></td>
                        <td><span className="tag tag-year">{s.year||"—"}</span></td>
                        <td><span className="tag tag-sec">{s.section||"—"}</span></td>
                        <td><button className="del-btn" onClick={()=>setConfirmId(s._id)}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </div>
        </main>
      </div>

      {confirmId&&(
        <div className="overlay">
          <div className="modal">
            <div className="modal-title">Delete Schedule?</div>
            <div className="modal-sub">This will permanently remove this schedule.</div>
            <div className="modal-btns">
              <button className="btn-cancel" onClick={()=>setConfirmId(null)}>Cancel</button>
              <button className="btn-confirm" onClick={()=>handleDelete(confirmId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {toast&&<div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </>
  );
}