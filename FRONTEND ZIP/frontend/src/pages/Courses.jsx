import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCourses, addCourse, deleteCourse } from "../api";

const SIDEBAR_ITEMS = [
  { label: "Dashboard",  path: "/dashboard",  icon: "⊞" },
  { label: "Classrooms", path: "/classrooms", icon: "▦" },
  { label: "Faculty",    path: "/faculty",    icon: "◎" },
  { label: "Courses",    path: "/courses",    icon: "◈" },
  { label: "Schedule",   path: "/schedule",   icon: "◫" },
];

const CREDIT_COLOR = { 1: "#38bdf8", 2: "#a78bfa", 3: "#34d399", 4: "#fbbf24", 5: "#f87171" };

function Sidebar({ active }) {
  const navigate = useNavigate();
  return (
    <aside className="sidebar">
      <div className="sidebar-logo"><div className="logo-box">⊞</div>SmartSched</div>
      <nav className="sidebar-nav">
        {SIDEBAR_ITEMS.map(item => (
          <div key={item.path} className={`nav-item ${active === item.label ? "active" : ""}`} onClick={() => navigate(item.path)}>
            <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
          </div>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="user-avatar">A</div>
        <div><div className="user-name">Admin</div><div className="user-role">Administrator</div></div>
      </div>
    </aside>
  );
}

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div className={`toast toast-${type}`}>
      <span>{type === "success" ? "✓" : "✕"}</span>{msg}
      <button onClick={onClose}>×</button>
    </div>
  );
}

export default function Courses() {
  const [courses, setCourses]     = useState([]);
  const [name, setName]           = useState("");
  const [code, setCode]           = useState("");
  const [credits, setCredits]     = useState("");
  const [loading, setLoading]     = useState(true);
  const [adding, setAdding]       = useState(false);
  const [search, setSearch]       = useState("");
  const [toast, setToast]         = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const fetchCourses = async () => {
    try { const res = await getCourses(); setCourses(res.data); }
    catch { showToast("Failed to load courses.", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const handleAdd = async () => {
    if (!name.trim() || !code.trim() || !credits) return;
    setAdding(true);
    try {
      await addCourse({ name: name.trim(), code: code.trim().toUpperCase(), credits: Number(credits) });
      setName(""); setCode(""); setCredits("");
      fetchCourses(); showToast(`"${name.trim()}" added!`);
    } catch { showToast("Failed to add course. Code may already exist.", "error"); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteCourse(id); fetchCourses(); showToast("Course removed."); }
    catch { showToast("Delete failed.", "error"); }
    finally { setConfirmId(null); }
  };

  const filtered = courses.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  const totalCredits = courses.reduce((s, c) => s + Number(c.credits), 0);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #04070f; --surf: #0b1120; --surf2: #101828;
          --border: rgba(255,255,255,0.07); --text: #e2e8f8;
          --muted: #4a5568; --blue: #38bdf8; --green: #34d399;
          --red: #f87171; --purple: #a78bfa; --yellow: #fbbf24;
        }
        body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; }
        .layout { display: flex; min-height: 100vh; }
        .sidebar { width: 230px; flex-shrink: 0; background: var(--surf); border-right: 1px solid var(--border); display: flex; flex-direction: column; padding: 28px 16px; position: relative; }
        .sidebar::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 200px; background: radial-gradient(ellipse at top left, rgba(52,211,153,0.08), transparent); pointer-events: none; }
        .sidebar-logo { display: flex; align-items: center; gap: 10px; font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 800; color: var(--blue); padding: 4px 8px 28px; }
        .logo-box { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, #1a6fa8, var(--blue)); display: flex; align-items: center; justify-content: center; font-size: 17px; color: #fff; flex-shrink: 0; }
        .sidebar-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 11px; cursor: pointer; font-size: 14px; font-weight: 500; color: var(--muted); transition: all 0.2s; border: 1px solid transparent; }
        .nav-item:hover { color: var(--text); background: rgba(255,255,255,0.05); }
        .nav-item.active { color: var(--green); background: rgba(52,211,153,0.1); border-color: rgba(52,211,153,0.2); }
        .nav-icon { font-size: 17px; width: 22px; text-align: center; }
        .sidebar-user { display: flex; align-items: center; gap: 10px; padding: 14px 10px; margin-top: 16px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 12px; }
        .user-avatar { width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; background: linear-gradient(135deg, var(--blue), var(--purple)); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; }
        .user-name { font-size: 13px; font-weight: 600; }
        .user-role { font-size: 11px; color: var(--muted); }

        .main-content { flex: 1; padding: 36px 40px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.08) transparent; }
        .page-title { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; background: linear-gradient(90deg, #fff 20%, var(--green)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .page-sub { font-size: 13px; color: var(--muted); margin-top: 5px; margin-bottom: 28px; }

        .summary-row { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; margin-bottom: 26px; }
        .chip { background: var(--surf); border: 1px solid var(--border); border-radius: 14px; padding: 16px 18px; display: flex; align-items: center; gap: 14px; animation: fadeUp 0.4s both; }
        .chip-icon { width: 40px; height: 40px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-size: 19px; flex-shrink: 0; }
        .chip-val { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; }
        .chip-lbl { font-size: 11px; color: var(--muted); margin-top: 2px; }

        .add-form { background: var(--surf); border: 1px solid var(--border); border-radius: 16px; padding: 22px 26px; margin-bottom: 24px; animation: fadeUp 0.4s 0.1s both; }
        .form-heading { font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 16px; }
        .form-row { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
        .field { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 150px; }
        .field-label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
        .field-input { background: var(--surf2); border: 1px solid var(--border); color: var(--text); padding: 11px 14px; border-radius: 10px; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; transition: all 0.2s; }
        .field-input:focus { border-color: var(--green); box-shadow: 0 0 0 3px rgba(52,211,153,0.1); }
        .field-input::placeholder { color: var(--muted); }
        .add-btn { display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #0f6b4a, var(--green)); color: #04070f; border: none; padding: 11px 22px; border-radius: 10px; font-size: 14px; font-weight: 700; font-family: 'Syne', sans-serif; cursor: pointer; transition: all 0.2s; white-space: nowrap; align-self: flex-end; }
        .add-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(52,211,153,0.25); }
        .add-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .toolbar { display: flex; gap: 12px; margin-bottom: 20px; animation: fadeUp 0.4s 0.2s both; }
        .search-box { position: relative; flex: 1; }
        .search-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 15px; pointer-events: none; }
        .search-input { width: 100%; background: var(--surf); border: 1px solid var(--border); color: var(--text); padding: 10px 14px 10px 38px; border-radius: 10px; font-size: 13px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s; }
        .search-input:focus { border-color: var(--green); }

        /* Course table */
        .course-table-wrap { background: var(--surf); border: 1px solid var(--border); border-radius: 18px; overflow: hidden; animation: fadeUp 0.4s 0.25s both; }
        .course-table { width: 100%; border-collapse: collapse; }
        .course-table thead tr { border-bottom: 1px solid var(--border); }
        .course-table th { padding: 14px 20px; text-align: left; font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.07em; }
        .course-table tbody tr { border-bottom: 1px solid rgba(255,255,255,0.04); transition: background 0.15s; }
        .course-table tbody tr:last-child { border-bottom: none; }
        .course-table tbody tr:hover { background: rgba(255,255,255,0.025); }
        .course-table td { padding: 14px 20px; font-size: 14px; vertical-align: middle; }
        .course-code { font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 800; padding: 4px 10px; border-radius: 8px; border: 1px solid; }
        .course-name { font-weight: 600; }
        .credit-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 20px; border: 1px solid; }
        .del-btn { display: flex; align-items: center; gap: 6px; background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.2); color: var(--red); border-radius: 8px; padding: 7px 14px; font-size: 12px; font-weight: 700; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.18s; }
        .del-btn:hover { background: rgba(248,113,113,0.18); }

        .skeleton { background: linear-gradient(90deg, var(--surf) 25%, var(--surf2) 50%, var(--surf) 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 18px; height: 250px; }
        @keyframes shimmer { to { background-position: -200% 0; } }
        .empty { text-align: center; padding: 60px; color: var(--muted); }
        .empty-icon { font-size: 42px; margin-bottom: 14px; }
        .empty h3 { font-family: 'Syne', sans-serif; font-size: 16px; color: var(--text); margin-bottom: 6px; }

        .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 100; }
        .confirm-box { background: var(--surf); border: 1px solid var(--border); border-radius: 20px; padding: 34px 30px; max-width: 360px; width: 90%; text-align: center; }
        .confirm-box h3 { font-family: 'Syne', sans-serif; font-size: 18px; margin-bottom: 10px; }
        .confirm-box p { font-size: 13px; color: var(--muted); margin-bottom: 26px; line-height: 1.6; }
        .confirm-btns { display: flex; gap: 10px; justify-content: center; }
        .btn-cancel { padding: 10px 24px; border-radius: 10px; border: 1px solid var(--border); background: transparent; color: var(--muted); cursor: pointer; font-size: 13px; font-family: 'DM Sans', sans-serif; font-weight: 600; }
        .btn-cancel:hover { color: var(--text); }
        .btn-del { padding: 10px 24px; border-radius: 10px; border: 1px solid rgba(248,113,113,0.3); background: rgba(248,113,113,0.14); color: var(--red); cursor: pointer; font-size: 13px; font-family: 'DM Sans', sans-serif; font-weight: 700; }
        .btn-del:hover { background: rgba(248,113,113,0.26); }

        .toast { position: fixed; bottom: 28px; right: 28px; z-index: 200; padding: 13px 18px; border-radius: 12px; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 10px; animation: slideIn 0.25s ease; box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
        .toast-success { background: #0a2a1e; border: 1px solid rgba(52,211,153,0.4); color: var(--green); }
        .toast-error   { background: #2a0e0e; border: 1px solid rgba(248,113,113,0.4); color: var(--red); }
        .toast button  { background: none; border: none; color: inherit; cursor: pointer; font-size: 17px; margin-left: 4px; }

        @keyframes fadeUp  { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: none; } }
      `}</style>

      <div className="layout">
        <Sidebar active="Courses" />
        <div className="main-content">
          <div className="page-title">Course Management</div>
          <div className="page-sub">Create and manage all academic courses offered in your institution.</div>

          <div className="summary-row">
            {[
              { icon: "◈", color: "#34d399", bg: "rgba(52,211,153,0.12)",  val: courses.length, lbl: "Total Courses",  delay: 0   },
              { icon: "◎", color: "#fbbf24", bg: "rgba(251,191,36,0.12)",  val: totalCredits,   lbl: "Total Credits",  delay: 80  },
              { icon: "▦", color: "#38bdf8", bg: "rgba(56,189,248,0.12)",  val: courses.length ? (totalCredits / courses.length).toFixed(1) : 0, lbl: "Avg Credits", delay: 160 },
            ].map((c, i) => (
              <div className="chip" key={i} style={{ animationDelay:`${c.delay}ms` }}>
                <div className="chip-icon" style={{ background: c.bg, color: c.color }}>{c.icon}</div>
                <div><div className="chip-val">{c.val}</div><div className="chip-lbl">{c.lbl}</div></div>
              </div>
            ))}
          </div>

          <div className="add-form">
            <div className="form-heading">+ Add New Course</div>
            <div className="form-row">
              <div className="field">
                <label className="field-label">Course Name</label>
                <input className="field-input" placeholder="e.g. Data Structures" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="field" style={{ maxWidth: 160 }}>
                <label className="field-label">Course Code</label>
                <input className="field-input" placeholder="e.g. CS301" value={code} onChange={e => setCode(e.target.value)} />
              </div>
              <div className="field" style={{ maxWidth: 120 }}>
                <label className="field-label">Credits</label>
                <input className="field-input" type="number" placeholder="e.g. 3" value={credits} onChange={e => setCredits(e.target.value)} min="1" max="5" />
              </div>
              <button className="add-btn" onClick={handleAdd} disabled={adding || !name || !code || !credits}>
                {adding ? "Adding…" : "＋ Add Course"}
              </button>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <span className="search-icon">⌕</span>
              <input className="search-input" placeholder="Search courses by name or code…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {loading
            ? <div className="skeleton" />
            : filtered.length === 0
              ? <div className="empty"><div className="empty-icon">◈</div><h3>No courses found</h3><p>Add a course using the form above.</p></div>
              : (
                <div className="course-table-wrap">
                  <table className="course-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((c, i) => {
                        const color = CREDIT_COLOR[Number(c.credits)] || "#94a3b8";
                        return (
                          <tr key={c._id}>
                            <td style={{ color: "var(--muted)", fontFamily: "'Syne',sans-serif", fontWeight: 700 }}>{String(i+1).padStart(2,"0")}</td>
                            <td><span className="course-code" style={{ color, background: color+"18", borderColor: color+"33" }}>{c.code}</span></td>
                            <td><span className="course-name">{c.name}</span></td>
                            <td>
                              <span className="credit-badge" style={{ color, background: color+"12", borderColor: color+"28" }}>
                                {"★".repeat(Number(c.credits))} {c.credits} Credits
                              </span>
                            </td>
                            <td>
                              <button className="del-btn" onClick={() => setConfirmId(c._id)}>🗑 Remove</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
          }
        </div>
      </div>

      {confirmId && (
        <div className="overlay" onClick={() => setConfirmId(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <h3>Remove Course?</h3>
            <p>This course will be permanently deleted and removed from all schedules.</p>
            <div className="confirm-btns">
              <button className="btn-cancel" onClick={() => setConfirmId(null)}>Cancel</button>
              <button className="btn-del" onClick={() => handleDelete(confirmId)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}