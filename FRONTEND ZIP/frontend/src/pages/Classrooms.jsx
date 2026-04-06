import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getClassrooms, addClassroom, deleteClassroom } from "../api";

const SIDEBAR_ITEMS = [
  { label: "Dashboard",  path: "/dashboard",  icon: "⊞" },
  { label: "Classrooms", path: "/classrooms", icon: "▦" },
  { label: "Faculty",    path: "/faculty",    icon: "◎" },
  { label: "Courses",    path: "/courses",    icon: "◈" },
  { label: "Schedule",   path: "/schedule",   icon: "◫" },
];

const CAP_COLOR = (cap) => {
  if (cap >= 80) return "#f87171";
  if (cap >= 60) return "#fbbf24";
  if (cap >= 40) return "#34d399";
  return "#38bdf8";
};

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

export default function Classrooms() {
  const [rooms, setRooms]         = useState([]);
  const [name, setName]           = useState("");
  const [capacity, setCapacity]   = useState("");
  const [location, setLocation]   = useState("");
  const [loading, setLoading]     = useState(true);
  const [adding, setAdding]       = useState(false);
  const [search, setSearch]       = useState("");
  const [toast, setToast]         = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const fetchRooms = async () => {
    try { const res = await getClassrooms(); setRooms(res.data); }
    catch { showToast("Failed to load classrooms.", "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRooms(); }, []);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const handleAdd = async () => {
    if (!name.trim() || !capacity) { showToast("Name and capacity are required.", "error"); return; }
    setAdding(true);
    try {
      await addClassroom({ name: name.trim(), capacity: Number(capacity), location: location.trim() });
      setName(""); setCapacity(""); setLocation("");
      fetchRooms(); showToast(`Room "${name.trim()}" added!`);
    } catch { showToast("Failed to add. Room name may already exist.", "error"); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteClassroom(id); fetchRooms(); showToast("Classroom removed."); }
    catch { showToast("Delete failed.", "error"); }
    finally { setConfirmId(null); }
  };

  const filtered = rooms.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.location || "").toLowerCase().includes(search.toLowerCase())
  );

  const totalCapacity = rooms.reduce((s, r) => s + Number(r.capacity), 0);
  const avgCapacity   = rooms.length ? Math.round(totalCapacity / rooms.length) : 0;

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
        .sidebar::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 200px; background: radial-gradient(ellipse at top left, rgba(56,189,248,0.08), transparent); pointer-events: none; }
        .sidebar-logo { display: flex; align-items: center; gap: 10px; font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 800; color: var(--blue); padding: 4px 8px 28px; }
        .logo-box { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, #1a6fa8, var(--blue)); display: flex; align-items: center; justify-content: center; font-size: 17px; color: #fff; flex-shrink: 0; }
        .sidebar-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 11px; cursor: pointer; font-size: 14px; font-weight: 500; color: var(--muted); transition: all 0.2s; border: 1px solid transparent; }
        .nav-item:hover { color: var(--text); background: rgba(255,255,255,0.05); }
        .nav-item.active { color: var(--blue); background: rgba(56,189,248,0.1); border-color: rgba(56,189,248,0.2); }
        .nav-icon { font-size: 17px; width: 22px; text-align: center; }
        .sidebar-user { display: flex; align-items: center; gap: 10px; padding: 14px 10px; margin-top: 16px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 12px; }
        .user-avatar { width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; background: linear-gradient(135deg, var(--blue), var(--purple)); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; }
        .user-name { font-size: 13px; font-weight: 600; }
        .user-role { font-size: 11px; color: var(--muted); }

        .main-content { flex: 1; padding: 36px 40px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.08) transparent; }
        .page-title { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; background: linear-gradient(90deg, #fff 20%, var(--blue)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .page-sub { font-size: 13px; color: var(--muted); margin-top: 5px; margin-bottom: 28px; }

        .summary-row { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; margin-bottom: 26px; }
        .chip { background: var(--surf); border: 1px solid var(--border); border-radius: 14px; padding: 16px 18px; display: flex; align-items: center; gap: 14px; animation: fadeUp 0.4s both; }
        .chip-icon { width: 40px; height: 40px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-size: 19px; flex-shrink: 0; }
        .chip-val { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; }
        .chip-lbl { font-size: 11px; color: var(--muted); margin-top: 2px; }

        .add-form { background: var(--surf); border: 1px solid var(--border); border-radius: 16px; padding: 22px 26px; margin-bottom: 24px; animation: fadeUp 0.4s 0.1s both; }
        .form-heading { font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 16px; }
        .form-row { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
        .field { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 140px; }
        .field-label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
        .field-input { background: var(--surf2); border: 1px solid var(--border); color: var(--text); padding: 11px 14px; border-radius: 10px; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; transition: all 0.2s; }
        .field-input:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(56,189,248,0.1); }
        .field-input::placeholder { color: var(--muted); }
        .add-btn { display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #1a6fa8, var(--blue)); color: #fff; border: none; padding: 11px 22px; border-radius: 10px; font-size: 14px; font-weight: 700; font-family: 'Syne', sans-serif; cursor: pointer; transition: all 0.2s; white-space: nowrap; align-self: flex-end; }
        .add-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(56,189,248,0.25); }
        .add-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .toolbar { display: flex; gap: 12px; margin-bottom: 20px; }
        .search-box { position: relative; flex: 1; }
        .search-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 15px; pointer-events: none; }
        .search-input { width: 100%; background: var(--surf); border: 1px solid var(--border); color: var(--text); padding: 10px 14px 10px 38px; border-radius: 10px; font-size: 13px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s; }
        .search-input:focus { border-color: var(--blue); }

        .rooms-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px,1fr)); gap: 18px; }
        .room-card { background: var(--surf); border: 1px solid var(--border); border-radius: 18px; padding: 22px; position: relative; overflow: hidden; animation: fadeUp 0.4s both; transition: transform 0.2s, border-color 0.2s; }
        .room-card:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.14); }
        .card-glow { position: absolute; top: -30px; right: -30px; width: 110px; height: 110px; border-radius: 50%; opacity: 0.12; filter: blur(30px); pointer-events: none; }

        .room-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .room-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
        .room-name { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 800; }
        .room-location { font-size: 12px; color: var(--muted); margin-top: 3px; }

        .cap-bar-wrap { margin-bottom: 16px; }
        .cap-label { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; }
        .cap-text { color: var(--muted); }
        .cap-val { font-weight: 700; }
        .cap-bar { height: 6px; border-radius: 3px; background: rgba(255,255,255,0.06); overflow: hidden; }
        .cap-fill { height: 100%; border-radius: 3px; transition: width 1s ease; }

        .room-meta { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
        .meta-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }

        .del-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.2); color: var(--red); border-radius: 9px; padding: 9px; font-size: 12px; font-weight: 700; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.18s; }
        .del-btn:hover { background: rgba(248,113,113,0.18); }

        .skeleton { background: linear-gradient(90deg, var(--surf) 25%, var(--surf2) 50%, var(--surf) 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 18px; height: 200px; }
        @keyframes shimmer { to { background-position: -200% 0; } }
        .empty { grid-column: 1/-1; text-align: center; padding: 60px; color: var(--muted); }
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
        <Sidebar active="Classrooms" />
        <div className="main-content">
          <div className="page-title">Classroom Management</div>
          <div className="page-sub">Add and manage all classrooms and their seating capacity.</div>

          {/* Summary */}
          <div className="summary-row">
            {[
              { icon: "▦", color: "#38bdf8", bg: "rgba(56,189,248,0.12)", val: rooms.length,    lbl: "Total Rooms"     },
              { icon: "◎", color: "#34d399", bg: "rgba(52,211,153,0.12)", val: totalCapacity,   lbl: "Total Capacity"  },
              { icon: "◈", color: "#fbbf24", bg: "rgba(251,191,36,0.12)", val: avgCapacity,     lbl: "Avg Capacity"    },
            ].map((c, i) => (
              <div className="chip" key={i}>
                <div className="chip-icon" style={{ background: c.bg, color: c.color }}>{c.icon}</div>
                <div><div className="chip-val">{c.val}</div><div className="chip-lbl">{c.lbl}</div></div>
              </div>
            ))}
          </div>

          {/* Add form */}
          <div className="add-form">
            <div className="form-heading">+ Add New Classroom</div>
            <div className="form-row">
              <div className="field">
                <label className="field-label">Room Name</label>
                <input className="field-input" placeholder="e.g. A-101" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="field" style={{ maxWidth: 140 }}>
                <label className="field-label">Capacity</label>
                <input className="field-input" type="number" placeholder="e.g. 60" value={capacity} onChange={e => setCapacity(e.target.value)} min="1" />
              </div>
              <div className="field">
                <label className="field-label">Location (optional)</label>
                <input className="field-input" placeholder="e.g. Block A, Floor 1" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
              <button className="add-btn" onClick={handleAdd} disabled={adding || !name || !capacity}>
                {adding ? "Adding…" : "＋ Add Room"}
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="toolbar">
            <div className="search-box">
              <span className="search-icon">⌕</span>
              <input className="search-input" placeholder="Search by room name or location…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {/* Room cards */}
          <div className="rooms-grid">
            {loading
              ? [0,1,2,3].map(i => <div key={i} className="skeleton" style={{ animationDelay:`${i*80}ms` }} />)
              : filtered.length === 0
                ? <div className="empty"><div className="empty-icon">▦</div><h3>No classrooms found</h3><p>Add a classroom using the form above.</p></div>
                : filtered.map((r, i) => {
                    const color = CAP_COLOR(r.capacity);
                    const capPct = Math.min((r.capacity / 120) * 100, 100);
                    return (
                      <div className="room-card" key={r._id} style={{ animationDelay:`${i*60}ms` }}>
                        <div className="card-glow" style={{ background: color }} />
                        <div className="room-top">
                          <div>
                            <div className="room-name">{r.name}</div>
                            <div className="room-location">{r.location || "No location set"}</div>
                          </div>
                          <div className="room-icon" style={{ background: color+"18", color }}>▦</div>
                        </div>

                        <div className="cap-bar-wrap">
                          <div className="cap-label">
                            <span className="cap-text">Capacity</span>
                            <span className="cap-val" style={{ color }}>{r.capacity} seats</span>
                          </div>
                          <div className="cap-bar">
                            <div className="cap-fill" style={{ width:`${capPct}%`, background:`linear-gradient(90deg, ${color}88, ${color})` }} />
                          </div>
                        </div>

                        <div className="room-meta">
                          <div className="meta-row">
                            <span>◈</span>
                            {r.capacity >= 80 ? "Large Room" : r.capacity >= 40 ? "Medium Room" : "Small Room"}
                          </div>
                          {r.location && <div className="meta-row"><span>▦</span>{r.location}</div>}
                        </div>

                        <button className="del-btn" onClick={() => setConfirmId(r._id)}>🗑 Remove</button>
                      </div>
                    );
                  })
            }
          </div>
        </div>
      </div>

      {confirmId && (
        <div className="overlay" onClick={() => setConfirmId(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <h3>Remove Classroom?</h3>
            <p>This classroom will be permanently deleted and removed from all schedules.</p>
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