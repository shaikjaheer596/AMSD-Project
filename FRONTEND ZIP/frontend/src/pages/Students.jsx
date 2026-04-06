import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getStudents, addStudent, deleteStudent } from "../api";

const SIDEBAR_ITEMS = [
  { label: "Dashboard",  path: "/dashboard",  icon: "⊞" },
  { label: "Classrooms", path: "/classrooms", icon: "▦" },
  { label: "Faculty",    path: "/faculty",    icon: "◎" },
  { label: "Courses",    path: "/courses",    icon: "◈" },
  { label: "Schedule",   path: "/schedule",   icon: "◫" },
  { label: "Students",   path: "/students",   icon: "◉" },
  { label: "Conflicts",  path: "/conflicts",  icon: "⚠" },
];

const PROGRAMS    = ["B.Tech", "Pharmacy", "MCA", "MBA", "M.Tech"];
const DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "Pharmacy", "MCA", "MBA"];
const YEARS       = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const SECTIONS    = ["A", "B", "C", "D"];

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
            <span style={{fontSize:"16px",width:"20px",textAlign:"center"}}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>
      <div style={{marginTop:"auto",paddingTop:"16px",borderTop:"1px solid rgba(255,255,255,0.06)",display:"flex",alignItems:"center",gap:"10px",padding:"12px 10px",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"12px"}}>
        <div style={{width:"34px",height:"34px",background:"linear-gradient(135deg,#38bdf8,#a78bfa)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:"14px",color:"#fff",flexShrink:0}}>A</div>
        <div><div style={{fontSize:"13px",fontWeight:600,color:"#fff"}}>Admin</div><div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)"}}>Administrator</div></div>
      </div>
    </aside>
  );
}

export default function Students() {
  const navigate = useNavigate();
  const [students,  setStudents]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [adding,    setAdding]    = useState(false);
  const [search,    setSearch]    = useState("");
  const [toast,     setToast]     = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [name,       setName]       = useState("");
  const [rollNo,     setRollNo]     = useState("");
  const [password,   setPassword]   = useState("");
  const [program,    setProgram]    = useState("B.Tech");
  const [department, setDepartment] = useState("CSE");
  const [year,       setYear]       = useState("1st Year");
  const [section,    setSection]    = useState("A");

  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    setLoading(true);
    getStudents().then(r => { setStudents(r.data); setLoading(false); }).catch(() => setLoading(false));
  };

  const showToast = (msg, type="success") => setToast({ msg, type });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name || !rollNo || !password) { showToast("Name, Roll No and Password required.", "error"); return; }
    setAdding(true);
    try {
      await addStudent({ name, rollNo, password, program, department, year, section });
      showToast("Student added successfully!");
      setName(""); setRollNo(""); setPassword("");
      fetchStudents();
    } catch (err) {
      showToast(err.response?.data?.error || "Failed to add student.", "error");
    } finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteStudent(id); setStudents(s => s.filter(x => x._id !== id)); showToast("Student removed."); }
    catch { showToast("Delete failed.", "error"); }
    setConfirmId(null);
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase()) ||
    (s.department||"").toLowerCase().includes(search.toLowerCase()) ||
    (s.program||"").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#04070f;font-family:'DM Sans',sans-serif;color:#e2e8f0;}
        .layout{display:flex;min-height:100vh;}
        .main{flex:1;padding:36px 40px;overflow-y:auto;}
        .page-title{font-family:'Syne',sans-serif;font-size:28px;font-weight:800;background:linear-gradient(90deg,#fff 20%,#38bdf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
        .page-sub{font-size:13px;color:rgba(255,255,255,0.35);margin-top:5px;margin-bottom:24px;}
        .add-form{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:16px;padding:22px 26px;margin-bottom:24px;}
        .form-title{font-family:'Syne',sans-serif;font-size:15px;font-weight:800;color:#fff;margin-bottom:16px;}
        .form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-bottom:14px;}
        .form-group{display:flex;flex-direction:column;gap:5px;}
        .form-label{font-size:11px;font-weight:700;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.05em;}
        .form-input,.form-select{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#fff;padding:10px 12px;border-radius:9px;font-size:14px;font-family:'DM Sans',sans-serif;outline:none;transition:all 0.2s;width:100%;}
        .form-input:focus,.form-select:focus{border-color:rgba(56,189,248,0.5);background:rgba(56,189,248,0.05);}
        .form-input::placeholder{color:rgba(255,255,255,0.2);}
        .form-select option{background:#0b1120;}
        .add-btn{padding:10px 22px;background:linear-gradient(135deg,#1a6fa8,#38bdf8);color:#fff;border:none;border-radius:9px;font-size:14px;font-weight:700;cursor:pointer;transition:all 0.2s;font-family:'Syne',sans-serif;}
        .add-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 4px 14px rgba(56,189,248,0.3);}
        .add-btn:disabled{opacity:0.5;cursor:not-allowed;}
        .search-bar{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;font-family:'DM Sans',sans-serif;outline:none;width:300px;margin-bottom:16px;}
        .search-bar::placeholder{color:rgba(255,255,255,0.2);}
        .table-wrap{background:#0b1120;border:1px solid rgba(255,255,255,0.07);border-radius:14px;overflow:hidden;}
        .count-bar{padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:13px;color:rgba(255,255,255,0.35);}
        .count-bar strong{color:#38bdf8;}
        table{width:100%;border-collapse:collapse;}
        th{padding:11px 16px;text-align:left;font-size:11px;font-weight:700;color:rgba(255,255,255,0.3);text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid rgba(255,255,255,0.06);}
        td{padding:12px 16px;font-size:14px;color:rgba(255,255,255,0.8);border-bottom:1px solid rgba(255,255,255,0.04);}
        tr:last-child td{border-bottom:none;}
        tr:hover td{background:rgba(255,255,255,0.02);}
        .roll-badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;background:rgba(56,189,248,0.1);color:#38bdf8;}
        .prog-badge{display:inline-block;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:700;background:rgba(167,139,250,0.1);color:#a78bfa;}
        .del-btn{padding:5px 12px;border-radius:7px;border:1px solid rgba(248,113,113,0.2);background:rgba(248,113,113,0.08);color:#f87171;cursor:pointer;font-size:12px;font-weight:600;}
        .del-btn:hover{background:rgba(248,113,113,0.16);}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:100;}
        .modal{background:#0d1526;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:28px;width:340px;text-align:center;}
        .modal-title{font-family:'Syne',sans-serif;font-size:17px;font-weight:800;color:#fff;margin-bottom:8px;}
        .modal-sub{font-size:13px;color:rgba(255,255,255,0.4);margin-bottom:20px;}
        .modal-btns{display:flex;gap:10px;justify-content:center;}
        .btn-cancel{padding:9px 20px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);background:transparent;color:rgba(255,255,255,0.5);cursor:pointer;font-size:14px;font-weight:600;}
        .btn-confirm{padding:9px 20px;border-radius:8px;border:none;background:linear-gradient(135deg,#dc2626,#f87171);color:#fff;cursor:pointer;font-size:14px;font-weight:700;}
        .toast{position:fixed;bottom:24px;right:24px;padding:12px 18px;border-radius:10px;font-size:14px;font-weight:500;z-index:200;animation:fadeIn 0.3s;}
        .toast-success{background:#0d2e1a;border:1px solid rgba(52,211,153,0.3);color:#34d399;}
        .toast-error{background:#2e0d0d;border:1px solid rgba(248,113,113,0.3);color:#f87171;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        .empty{text-align:center;padding:40px;color:rgba(255,255,255,0.25);font-size:14px;}
        .loader{text-align:center;padding:40px;color:rgba(255,255,255,0.3);}
      `}</style>

      <div className="layout">
        <Sidebar active="Students" />
        <main className="main">
          <div className="page-title">Students</div>
          <div className="page-sub">Manage student accounts with program, department, year and section</div>

          <form className="add-form" onSubmit={handleAdd}>
            <div className="form-title">➕ Add New Student</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="Student name" value={name} onChange={e => setName(e.target.value)}/>
              </div>
              <div className="form-group">
                <label className="form-label">Roll Number *</label>
                <input className="form-input" placeholder="e.g. 24B11CS001" value={rollNo} onChange={e => setRollNo(e.target.value)}/>
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" placeholder="Set password" type="password" value={password} onChange={e => setPassword(e.target.value)}/>
              </div>
              <div className="form-group">
                <label className="form-label">Program</label>
                <select className="form-select" value={program} onChange={e => setProgram(e.target.value)}>
                  {PROGRAMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-select" value={department} onChange={e => setDepartment(e.target.value)}>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select className="form-select" value={year} onChange={e => setYear(e.target.value)}>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Section</label>
                <select className="form-select" value={section} onChange={e => setSection(e.target.value)}>
                  {SECTIONS.map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
              </div>
            </div>
            <button className="add-btn" type="submit" disabled={adding}>{adding?"Adding...":"Add Student"}</button>
          </form>

          <input className="search-bar" placeholder="🔍 Search by name, roll no, department..." value={search} onChange={e => setSearch(e.target.value)}/>

          <div className="table-wrap">
            <div className="count-bar">Showing <strong>{filtered.length}</strong> of {students.length} students</div>
            {loading ? <div className="loader">Loading...</div>
              : filtered.length === 0 ? <div className="empty">No students found.</div>
              : (
                <table>
                  <thead>
                    <tr><th>#</th><th>Name</th><th>Roll No</th><th>Program</th><th>Dept</th><th>Year</th><th>Section</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {filtered.map((s,i) => (
                      <tr key={s._id}>
                        <td style={{color:"rgba(255,255,255,0.3)"}}>{i+1}</td>
                        <td style={{fontWeight:600,color:"#fff"}}>{s.name}</td>
                        <td><span className="roll-badge">{s.rollNo}</span></td>
                        <td><span className="prog-badge">{s.program||"B.Tech"}</span></td>
                        <td>{s.department||"—"}</td>
                        <td>{s.year||"—"}</td>
                        <td>{s.section||"—"}</td>
                        <td><button className="del-btn" onClick={() => setConfirmId(s._id)}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </div>
        </main>
      </div>

      {confirmId && (
        <div className="overlay">
          <div className="modal">
            <div className="modal-title">Delete Student?</div>
            <div className="modal-sub">This will permanently remove the student.</div>
            <div className="modal-btns">
              <button className="btn-cancel" onClick={() => setConfirmId(null)}>Cancel</button>
              <button className="btn-confirm" onClick={() => handleDelete(confirmId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </>
  );
}