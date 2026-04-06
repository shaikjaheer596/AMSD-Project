import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getConflicts, deleteSchedule, getSchedule } from "../api";

const SIDEBAR_ITEMS = [
  { label: "Dashboard",  path: "/dashboard",  icon: "⊞" },
  { label: "Classrooms", path: "/classrooms", icon: "▦" },
  { label: "Faculty",    path: "/faculty",    icon: "◎" },
  { label: "Courses",    path: "/courses",    icon: "◈" },
  { label: "Schedule",   path: "/schedule",   icon: "◫" },
  { label: "Students",   path: "/students",   icon: "◉" },
  { label: "Conflicts",  path: "/conflicts",  icon: "⚠" },
];

function Sidebar({ active }) {
  const navigate = useNavigate();
  return (
    <aside style={{width:"230px",background:"#080d1a",borderRight:"1px solid rgba(255,255,255,0.07)",display:"flex",flexDirection:"column",padding:"24px 16px",flexShrink:0}}>
      <div style={{display:"flex",alignItems:"center",gap:"10px",padding:"4px 8px 28px",fontFamily:"'Outfit',sans-serif",fontSize:"16px",fontWeight:800,color:"#ef4444"}}>
        <div style={{width:"34px",height:"34px",background:"linear-gradient(135deg,#dc2626,#ef4444)",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"17px",color:"#fff",flexShrink:0}}>⊞</div>
        SmartSched
      </div>
      <nav style={{display:"flex",flexDirection:"column",gap:"3px",flex:1}}>
        {SIDEBAR_ITEMS.map(item => (
          <div key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              display:"flex",alignItems:"center",gap:"12px",padding:"11px 12px",borderRadius:"11px",
              cursor:"pointer",fontSize:"14px",fontWeight:500,transition:"all 0.2s",
              border: active===item.label ? "1px solid rgba(239,68,68,0.3)" : "1px solid transparent",
              color: active===item.label ? "#ef4444" : "rgba(255,255,255,0.4)",
              background: active===item.label ? "rgba(239,68,68,0.1)" : "transparent",
            }}>
            <span style={{fontSize:"16px",width:"20px",textAlign:"center"}}>{item.icon}</span>
            <span>{item.label}</span>
            {item.label==="Conflicts" && <span style={{marginLeft:"auto",background:"rgba(239,68,68,0.15)",color:"#ef4444",fontSize:"10px",fontWeight:700,padding:"2px 7px",borderRadius:"10px"}}>HOT</span>}
          </div>
        ))}
      </nav>
      <div style={{marginTop:"auto",paddingTop:"16px",borderTop:"1px solid rgba(255,255,255,0.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px",padding:"10px",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"12px"}}>
          <div style={{width:"34px",height:"34px",background:"linear-gradient(135deg,#ef4444,#a78bfa)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:"14px",color:"#fff",flexShrink:0}}>A</div>
          <div><div style={{fontSize:"13px",fontWeight:600,color:"#fff"}}>Admin</div><div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)"}}>Administrator</div></div>
        </div>
      </div>
    </aside>
  );
}

export default function Conflicts() {
  const navigate = useNavigate();
  const [conflicts, setConflicts] = useState([]);
  const [total,     setTotal]     = useState(0);
  const [loading,   setLoading]   = useState(true);
  const [toast,     setToast]     = useState(null);
  const [log,       setLog]       = useState(() => {
    try { return JSON.parse(localStorage.getItem("conflict_log") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    fetchConflicts();
  }, []);

  const fetchConflicts = async () => {
    setLoading(true);
    try {
      const res = await getConflicts();
      setConflicts(res.data.conflicts);
      setTotal(res.data.total);

      // Log new conflicts
      if (res.data.total > 0) {
        const newLog = [...res.data.conflicts.map(c => ({
          ...c,
          detectedAt: new Date().toISOString(),
          id: Math.random().toString(36).substr(2,9)
        }))];
        const merged = [...newLog, ...log].slice(0, 50);
        setLog(merged);
        localStorage.setItem("conflict_log", JSON.stringify(merged));
      }
    } catch {
      setToast({ msg: "Failed to load conflicts.", type: "error" });
    } finally { setLoading(false); }
  };

  const clearLog = () => {
    setLog([]);
    localStorage.removeItem("conflict_log");
    setToast({ msg: "Conflict log cleared.", type: "success" });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{background:#060910;font-family:'Plus Jakarta Sans',sans-serif;color:#e2e8f0;}
        .layout{display:flex;min-height:100vh;}
        .main{flex:1;padding:36px 40px;overflow-y:auto;}

        .page-header{margin-bottom:28px;}
        .page-title{font-family:'Outfit',sans-serif;font-size:28px;font-weight:800;color:#fff;display:flex;align-items:center;gap:12px;}
        .page-sub{font-size:13px;color:#64748b;margin-top:5px;}

        /* Summary */
        .summary{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:28px;}
        .sum-card{border-radius:16px;padding:22px;display:flex;align-items:center;gap:16px;}
        .sum-ico{width:48px;height:48px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;}
        .sum-val{font-family:'Outfit',sans-serif;font-size:32px;font-weight:800;color:#fff;line-height:1;}
        .sum-lbl{font-size:12px;margin-top:4px;}

        /* Conflict cards */
        .section-title{font-family:'Outfit',sans-serif;font-size:16px;font-weight:700;color:#fff;margin-bottom:16px;display:flex;align-items:center;gap:10px;}
        .conflicts-list{display:flex;flex-direction:column;gap:14px;margin-bottom:32px;}

        .conflict-card{border-radius:16px;padding:22px;position:relative;overflow:hidden;animation:fadeUp 0.4s both;}
        .conflict-card.high{background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.25);}
        .conflict-type-badge{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:14px;}
        .conflict-type-badge.classroom{background:rgba(239,68,68,0.12);color:#ef4444;border:1px solid rgba(239,68,68,0.2);}
        .conflict-type-badge.faculty{background:rgba(245,158,11,0.12);color:#f59e0b;border:1px solid rgba(245,158,11,0.2);}
        .conflict-msg{font-family:'Outfit',sans-serif;font-size:17px;font-weight:700;color:#fff;margin-bottom:8px;}
        .conflict-day{font-size:12px;color:#94a3b8;margin-bottom:16px;display:flex;align-items:center;gap:6px;}

        .conflict-slots{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
        .slot{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:14px;}
        .slot-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;}
        .slot-label.a{color:#3b82f6;}
        .slot-label.b{color:#8b5cf6;}
        .slot-course{font-size:14px;font-weight:600;color:#fff;margin-bottom:4px;}
        .slot-detail{font-size:12px;color:#64748b;display:flex;align-items:center;gap:5px;margin-top:3px;}
        .slot-time{display:inline-block;background:rgba(239,68,68,0.1);color:#ef4444;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:700;margin-top:6px;}

        /* Log */
        .log-wrap{background:#0d1321;border:1px solid rgba(255,255,255,0.07);border-radius:16px;overflow:hidden;}
        .log-header{padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.07);display:flex;align-items:center;justify-content:space-between;}
        .log-item{padding:14px 20px;border-bottom:1px solid rgba(255,255,255,0.04);display:flex;align-items:flex-start;gap:12px;}
        .log-item:last-child{border-bottom:none;}
        .log-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;margin-top:5px;}
        .log-dot.high{background:#ef4444;box-shadow:0 0 8px rgba(239,68,68,0.5);}
        .log-msg{font-size:13px;color:#e2e8f0;font-weight:500;}
        .log-time{font-size:11px;color:#64748b;margin-top:3px;}
        .log-day-badge{display:inline-block;padding:1px 8px;border-radius:10px;font-size:10px;font-weight:700;background:rgba(239,68,68,0.1);color:#ef4444;margin-left:8px;}

        .clear-btn{padding:7px 14px;background:transparent;border:1px solid rgba(255,255,255,0.1);color:#64748b;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;transition:all 0.2s;font-family:'Plus Jakarta Sans',sans-serif;}
        .clear-btn:hover{border-color:rgba(239,68,68,0.3);color:#ef4444;}

        .no-conflicts{text-align:center;padding:60px;background:#0d1321;border:1px solid rgba(255,255,255,0.07);border-radius:16px;}
        .no-conflicts-icon{font-size:56px;margin-bottom:16px;}
        .no-conflicts h3{font-family:'Outfit',sans-serif;font-size:20px;font-weight:700;color:#fff;margin-bottom:8px;}
        .no-conflicts p{font-size:13px;color:#64748b;}

        .refresh-btn{padding:9px 20px;background:linear-gradient(135deg,#dc2626,#ef4444);color:#fff;border:none;border-radius:10px;cursor:pointer;font-size:13px;font-weight:700;transition:all 0.2s;font-family:'Plus Jakarta Sans',sans-serif;}
        .refresh-btn:hover{transform:translateY(-1px);box-shadow:0 4px 14px rgba(239,68,68,0.4);}

        .toast{position:fixed;bottom:24px;right:24px;padding:12px 18px;border-radius:10px;font-size:14px;font-weight:500;z-index:200;animation:fadeIn 0.3s;}
        .toast-success{background:#0d2e1a;border:1px solid rgba(52,211,153,0.3);color:#34d399;}
        .toast-error{background:#2e0d0d;border:1px solid rgba(248,113,113,0.3);color:#f87171;}

        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:none;}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
      `}</style>

      <div className="layout">
        <Sidebar active="Conflicts" />

        <main className="main">
          <div className="page-header">
            <div className="page-title">
              <span style={{fontSize:"28px"}}>⚠</span>
              Conflict Detection
              {total > 0 && <span style={{background:"#ef4444",color:"#fff",fontSize:"13px",fontWeight:700,padding:"3px 12px",borderRadius:"20px"}}>{total} Active</span>}
            </div>
            <div className="page-sub">Automatically detects classroom and faculty scheduling conflicts in real-time.</div>
          </div>

          {/* Summary */}
          <div className="summary">
            <div className="sum-card" style={{background:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.2)"}}>
              <div className="sum-ico" style={{background:"rgba(239,68,68,0.12)",color:"#ef4444"}}>⚠</div>
              <div>
                <div className="sum-val">{loading?"—":total}</div>
                <div className="sum-lbl" style={{color:"#ef4444"}}>Total Conflicts</div>
              </div>
            </div>
            <div className="sum-card" style={{background:"rgba(245,158,11,0.06)",border:"1px solid rgba(245,158,11,0.2)"}}>
              <div className="sum-ico" style={{background:"rgba(245,158,11,0.12)",color:"#f59e0b"}}>◎</div>
              <div>
                <div className="sum-val">{loading?"—":conflicts.filter(c=>c.type==="Faculty").length}</div>
                <div className="sum-lbl" style={{color:"#f59e0b"}}>Faculty Conflicts</div>
              </div>
            </div>
            <div className="sum-card" style={{background:"rgba(59,130,246,0.06)",border:"1px solid rgba(59,130,246,0.2)"}}>
              <div className="sum-ico" style={{background:"rgba(59,130,246,0.12)",color:"#3b82f6"}}>▦</div>
              <div>
                <div className="sum-val">{loading?"—":conflicts.filter(c=>c.type==="Classroom").length}</div>
                <div className="sum-lbl" style={{color:"#3b82f6"}}>Classroom Conflicts</div>
              </div>
            </div>
          </div>

          {/* Active Conflicts */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"16px"}}>
            <div className="section-title" style={{margin:0}}>
              🔴 Active Conflicts
              {total===0 && <span style={{fontSize:"12px",color:"#10b981",fontWeight:600}}>✓ All Clear!</span>}
            </div>
            <button className="refresh-btn" onClick={fetchConflicts}>↻ Re-scan</button>
          </div>

          {loading ? (
            <div style={{textAlign:"center",padding:"60px",color:"#64748b"}}>Scanning for conflicts...</div>
          ) : conflicts.length === 0 ? (
            <div className="no-conflicts">
              <div className="no-conflicts-icon">✅</div>
              <h3>No Conflicts Detected!</h3>
              <p>All schedules are clean. No classroom or faculty overlaps found.</p>
            </div>
          ) : (
            <div className="conflicts-list">
              {conflicts.map((c, i) => (
                <div className={`conflict-card high`} key={i} style={{animationDelay:`${i*0.08}s`}}>
                  <div className={`conflict-type-badge ${c.type.toLowerCase()}`}>
                    {c.type==="Classroom" ? "▦" : "◎"} {c.type} Conflict
                  </div>
                  <div className="conflict-msg">{c.message}</div>
                  <div className="conflict-day">
                    📅 {c.day}
                    <span style={{color:"rgba(255,255,255,0.2)"}}>•</span>
                    Overlapping time slots detected
                  </div>
                  <div className="conflict-slots">
                    <div className="slot">
                      <div className="slot-label a">▸ Schedule A</div>
                      <div className="slot-course">{c.scheduleA?.course || "—"}</div>
                      <div className="slot-detail">◎ {c.scheduleA?.faculty || "—"}</div>
                      <div className="slot-detail">▦ {c.scheduleA?.room || "—"}</div>
                      <div className="slot-time">{c.scheduleA?.time}</div>
                    </div>
                    <div className="slot">
                      <div className="slot-label b">▸ Schedule B</div>
                      <div className="slot-course">{c.scheduleB?.course || "—"}</div>
                      <div className="slot-detail">◎ {c.scheduleB?.faculty || "—"}</div>
                      <div className="slot-detail">▦ {c.scheduleB?.room || "—"}</div>
                      <div className="slot-time">{c.scheduleB?.time}</div>
                    </div>
                  </div>
                  <div style={{marginTop:"14px",padding:"10px 14px",background:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.15)",borderRadius:"10px",fontSize:"12px",color:"#f87171"}}>
                    💡 Fix: Go to Schedule page and delete one of the conflicting entries, then reschedule it to a different time or room.
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Conflict Log */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"16px"}}>
            <div className="section-title" style={{margin:0}}>📋 Conflict History Log</div>
            <button className="clear-btn" onClick={clearLog}>Clear Log</button>
          </div>
          <div className="log-wrap">
            <div className="log-header">
              <span style={{fontSize:"13px",color:"#64748b"}}>{log.length} entries recorded</span>
              <span style={{fontSize:"11px",color:"#64748b"}}>Auto-logged on each scan</span>
            </div>
            {log.length === 0 ? (
              <div style={{padding:"30px",textAlign:"center",color:"#64748b",fontSize:"13px"}}>No conflict history yet. Run a scan to detect conflicts.</div>
            ) : (
              log.slice(0,20).map((entry, i) => (
                <div className="log-item" key={i}>
                  <div className={`log-dot high`}/>
                  <div>
                    <div className="log-msg">
                      {entry.type} Conflict: {entry.message}
                      <span className="log-day-badge">{entry.day}</span>
                    </div>
                    <div className="log-time">
                      Detected: {entry.detectedAt ? new Date(entry.detectedAt).toLocaleString() : "—"} &nbsp;•&nbsp;
                      {entry.scheduleA?.time} overlaps {entry.scheduleB?.time}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.msg}
        </div>
      )}
    </>
  );
}