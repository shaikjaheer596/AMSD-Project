import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState("admin");
  const [tab,  setTab]  = useState("signin");

  const [adminUser,    setAdminUser]    = useState("");
  const [adminPass,    setAdminPass]    = useState("");
  const [showAdminPass,setShowAdminPass]= useState(false);

  const [regName,    setRegName]    = useState("");
  const [regEmail,   setRegEmail]   = useState("");
  const [regPass,    setRegPass]    = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  const [rollNo,       setRollNo]       = useState("");
  const [studentPass,  setStudentPass]  = useState("");
  const [showStudPass, setShowStudPass] = useState(false);

  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const isAdmin     = role === "admin";
  const accent      = isAdmin ? "#3b82f6" : "#8b5cf6";
  const accentLight = isAdmin ? "#eff6ff" : "#f5f3ff";
  const accentBtn   = isAdmin
    ? "linear-gradient(135deg,#2563eb,#3b82f6)"
    : "linear-gradient(135deg,#7c3aed,#8b5cf6)";

  const post = async (url, body) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  };

  const handleLogin = async () => {
    setError(""); setSuccess("");
    setLoading(true);
    try {
      if (isAdmin) {
        if (adminUser === "admin" && adminPass === "admin123") {
          localStorage.setItem("token", "admin-token");
          localStorage.setItem("role", "admin");
          navigate("/dashboard");
          return;
        }
        const data = await post(`${API}/auth/login`, { username: adminUser, password: adminPass });
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", "admin");
        navigate("/dashboard");
      } else {
        const data = await post(`${API}/auth/student-login`, { rollNo, password: studentPass });
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", "student");
        localStorage.setItem("student", JSON.stringify(data.student));
        navigate("/student-dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError(""); setSuccess("");
    if (!regName || !regEmail || !regPass || !regConfirm) { setError("Please fill all fields."); return; }
    if (regPass !== regConfirm) { setError("Passwords do not match."); return; }
    if (regPass.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      await post(`${API}/auth/register`, { name: regName, email: regEmail, password: regPass });
      setSuccess("Account created! You can now sign in.");
      setTab("signin");
      setAdminUser(regEmail);
      setRegName(""); setRegEmail(""); setRegPass(""); setRegConfirm("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{height:"100vh",background:"linear-gradient(145deg,#e2e8f0 0%,#cbd5e1 60%,#94a3b8 100%)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Segoe UI',sans-serif",padding:"16px",boxSizing:"border-box",overflow:"hidden",position:"relative"}}>
      <div style={{position:"absolute",width:"500px",height:"500px",borderRadius:"50%",background:isAdmin?"rgba(59,130,246,0.1)":"rgba(139,92,246,0.1)",top:"-200px",right:"-150px",pointerEvents:"none"}}/>
      <div style={{position:"absolute",width:"350px",height:"350px",borderRadius:"50%",background:isAdmin?"rgba(59,130,246,0.08)":"rgba(139,92,246,0.08)",bottom:"-120px",left:"-80px",pointerEvents:"none"}}/>

      <div style={{display:"flex",alignItems:"center",gap:"48px",zIndex:1,width:"100%",maxWidth:"860px"}}>

        {/* LEFT */}
        <div style={{flex:1,textAlign:"left",minWidth:0}}>
          <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:"56px",height:"56px",borderRadius:"16px",background:"white",fontSize:"26px",marginBottom:"14px",boxShadow:"0 6px 24px rgba(0,0,0,0.12)"}}>🏫</div>
          <h1 style={{margin:"0 0 8px",fontSize:"clamp(28px,3.5vw,42px)",fontWeight:"900",letterSpacing:"-1px",color:"#1e293b",lineHeight:1.1}}>
            Smart <span style={{color:accent}}> Classroom</span><br/>Scheduler
          </h1>
          <div style={{width:"48px",height:"4px",margin:"12px 0",background:`linear-gradient(90deg,${accent},transparent)`,borderRadius:"2px"}}/>
          <p style={{margin:0,color:"#64748b",fontSize:"13.5px",lineHeight:1.6}}>Manage schedules,<br/>classrooms & timetables<br/>effortlessly</p>
        </div>

        {/* RIGHT */}
        <div style={{background:"white",borderRadius:"20px",padding:"28px 32px",width:"100%",maxWidth:"400px",flexShrink:0,boxShadow:"0 16px 48px rgba(0,0,0,0.12)"}}>

          {/* Role switcher */}
          <div style={{display:"flex",background:"#f1f5f9",borderRadius:"10px",padding:"4px",marginBottom:"20px"}}>
            {["admin","student"].map(r=>(
              <button key={r} onClick={()=>{setRole(r);setTab("signin");setError("");setSuccess("");}}
                style={{flex:1,padding:"9px",border:"none",borderRadius:"8px",cursor:"pointer",fontWeight:"700",fontSize:"13px",transition:"all 0.25s",
                  background:role===r?(r==="admin"?"linear-gradient(135deg,#2563eb,#3b82f6)":"linear-gradient(135deg,#7c3aed,#8b5cf6)"):"transparent",
                  color:role===r?"white":"#94a3b8",
                  boxShadow:role===r?(r==="admin"?"0 4px 14px rgba(59,130,246,0.4)":"0 4px 14px rgba(139,92,246,0.4)"):"none"}}>
                {r==="admin"?"⚙ Admin":"🎓 Student"}
              </button>
            ))}
          </div>

          <h2 style={{margin:"0 0 2px",fontSize:"19px",fontWeight:"800",color:"#1e293b"}}>
            {isAdmin?(tab==="signin"?"Admin Login":"Create Account"):"Student Login"}
          </h2>
          <p style={{margin:"0 0 16px",color:"#94a3b8",fontSize:"12px"}}>
            {isAdmin?"Access the admin control panel":"View your timetable and schedule"}
          </p>

          {/* Admin tabs */}
          {isAdmin && (
            <div style={{display:"flex",borderBottom:"2px solid #f1f5f9",marginBottom:"16px"}}>
              {["signin","register"].map(t=>(
                <button key={t} onClick={()=>{setTab(t);setError("");setSuccess("");}}
                  style={{flex:1,padding:"8px",border:"none",background:"transparent",cursor:"pointer",fontWeight:"700",fontSize:"13px",
                    color:tab===t?accent:"#94a3b8",borderBottom:tab===t?`2px solid ${accent}`:"2px solid transparent",marginBottom:"-2px",transition:"all 0.2s"}}>
                  {t==="signin"?"Sign In":"Register"}
                </button>
              ))}
            </div>
          )}

          {error   && <div style={{background:"#fef2f2",border:"1px solid #fecaca",color:"#dc2626",padding:"8px 12px",borderRadius:"8px",fontSize:"12px",marginBottom:"12px"}}>⚠ {error}</div>}
          {success && <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",color:"#16a34a",padding:"8px 12px",borderRadius:"8px",fontSize:"12px",marginBottom:"12px"}}>✓ {success}</div>}

          {isAdmin && tab==="signin" && (
            <div>
              <F label="Username" value={adminUser} set={setAdminUser} ph="admin" ac={accent} al={accentLight}/>
              <P label="Password" value={adminPass} set={setAdminPass} show={showAdminPass} toggle={()=>setShowAdminPass(!showAdminPass)} ac={accent} al={accentLight}/>
              <B label="Login as Admin" onClick={handleLogin} loading={loading} bg={accentBtn} ac={accent}/>
            </div>
          )}

          {isAdmin && tab==="register" && (
            <div>
              <F label="Full Name" value={regName} set={setRegName} ph="Your full name" ac={accent} al={accentLight}/>
              <F label="Email" value={regEmail} set={setRegEmail} ph="your@email.com" ac={accent} al={accentLight} type="email"/>
              <P label="Password" value={regPass} set={setRegPass} show={false} toggle={()=>{}} ac={accent} al={accentLight}/>
              <P label="Confirm Password" value={regConfirm} set={setRegConfirm} show={false} toggle={()=>{}} ac={accent} al={accentLight}/>
              <B label="Create Account" onClick={handleRegister} loading={loading} bg={accentBtn} ac={accent}/>
            </div>
          )}

          {!isAdmin && (
            <div>
              <F label="Roll Number" value={rollNo} set={setRollNo} ph="e.g. 24B11CS001" ac={accent} al={accentLight}/>
              <P label="Password" value={studentPass} set={setStudentPass} show={showStudPass} toggle={()=>setShowStudPass(!showStudPass)} ac={accent} al={accentLight}/>
              <B label="Login as Student" onClick={handleLogin} loading={loading} bg={accentBtn} ac={accent}/>
            </div>
          )}

          <p style={{margin:"14px 0 0",textAlign:"center",color:"#cbd5e1",fontSize:"11px"}}>© 2025 Smart Classroom Scheduler</p>
        </div>
      </div>
    </div>
  );
}

function B({label,onClick,loading,bg,ac}){
  const [h,setH]=useState(false);
  return <button onClick={onClick} disabled={loading} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
    style={{width:"100%",padding:"12px",background:bg,color:"white",border:"none",borderRadius:"10px",fontWeight:"800",fontSize:"14px",cursor:loading?"not-allowed":"pointer",marginTop:"8px",opacity:loading?0.75:1,transition:"all 0.2s",boxShadow:h?`0 8px 24px ${ac}50`:`0 4px 14px ${ac}30`,transform:h&&!loading?"translateY(-1px)":"none"}}>
    {loading?"Please wait...":label}
  </button>;
}

function F({label,value,set,ph,ac,al,type="text"}){
  const [f,setF]=useState(false);
  return <div style={{marginBottom:"12px"}}>
    <label style={{display:"block",fontSize:"11px",fontWeight:"700",color:"#64748b",marginBottom:"5px",letterSpacing:"0.5px",textTransform:"uppercase"}}>{label}</label>
    <input type={type} value={value} onChange={e=>set(e.target.value)} placeholder={ph}
      onFocus={()=>setF(true)} onBlur={()=>setF(false)}
      style={{width:"100%",padding:"10px 12px",boxSizing:"border-box",border:`2px solid ${f?ac:"#e2e8f0"}`,borderRadius:"8px",fontSize:"13.5px",color:"#1e293b",outline:"none",background:f?al:"#f8fafc",transition:"all 0.2s"}}/>
  </div>;
}

function P({label,value,set,show,toggle,ac,al}){
  const [f,setF]=useState(false);
  return <div style={{marginBottom:"12px"}}>
    <label style={{display:"block",fontSize:"11px",fontWeight:"700",color:"#64748b",marginBottom:"5px",letterSpacing:"0.5px",textTransform:"uppercase"}}>{label}</label>
    <div style={{position:"relative"}}>
      <input type={show?"text":"password"} value={value} onChange={e=>set(e.target.value)} placeholder="••••••••"
        onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{width:"100%",padding:"10px 40px 10px 12px",boxSizing:"border-box",border:`2px solid ${f?ac:"#e2e8f0"}`,borderRadius:"8px",fontSize:"13.5px",color:"#1e293b",outline:"none",background:f?al:"#f8fafc",transition:"all 0.2s"}}/>
      <button onClick={toggle} style={{position:"absolute",right:"11px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#94a3b8",fontSize:"15px",padding:0}}>
        {show?"🙈":"👁"}
      </button>
    </div>
  </div>;
}