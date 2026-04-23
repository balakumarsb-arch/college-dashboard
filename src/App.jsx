import { useState, useMemo, useEffect } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, AreaChart, Area
} from "recharts";
import {
  GraduationCap, Users, AlertTriangle, CheckCircle, XCircle,
  Upload, Search, Bell, Star, Award, Calendar, CreditCard,
  UserCheck, BarChart2, Home, Settings, FileText,
  Target, Activity, DollarSign, Menu, X, BookOpen, TrendingUp
} from "lucide-react";

// ── THEME ─────────────────────────────────────────────────────────────────────
const T = {
  bg:"#F8FAFC", surface:"#FFFFFF", border:"#E2E8F0",
  primary:"#1E293B", secondary:"#64748B", accent:"#0F172A",
  success:"#10B981", warning:"#F59E0B", error:"#EF4444",
  text:"#0F172A", textSoft:"#475569", textMute:"#94A3B8",
};
const DC = { CSE:"#1E40AF",ECE:"#7C3AED",MECH:"#059669",CIVIL:"#D97706",IT:"#DC2626",EEE:"#C2410C" };
const DEPTS = ["CSE","ECE","MECH","CIVIL","IT","EEE"];
const YEARS = ["I Year","II Year","III Year","IV Year"];
const shadow = "0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)";

// ── MOCK DATA ─────────────────────────────────────────────────────────────────
const STUDENTS = (() => {
  const out = []; let id = 1000;
  DEPTS.forEach(dept => {
    YEARS.forEach((year, yi) => {
      for (let i = 0; i < 40 + Math.floor(Math.random() * 20); i++) {
        const cgpa = +(5.5 + Math.random() * 4.4).toFixed(2);
        const arrears = cgpa > 8 ? 0 : cgpa > 7 ? Math.floor(Math.random() * 2) : cgpa > 6 ? Math.floor(Math.random() * 4) : Math.floor(Math.random() * 8) + 1;
        const att = +(65 + Math.random() * 35).toFixed(1);
        const paid = Math.random() > 0.25;
        out.push({ id:`${dept}${String(id++).padStart(4,"0")}`, dept, year, yearNum:yi+1, cgpa, arrears, att, paid, feesPending:paid?0:Math.floor(15000+Math.random()*50000), eligible:cgpa>=6.5&&arrears===0&&att>=75 });
      }
    });
  });
  return out;
})();

const avg = arr => arr.length ? +(arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(2) : 0;
const pct = (n, d) => d ? +((n/d)*100).toFixed(1) : 0;

// ── SHARED UI ─────────────────────────────────────────────────────────────────
function Card({ children, style, accent }) {
  return (
    <div style={{ background:T.surface, borderRadius:20, border:`1.5px solid ${accent?accent+"33":T.border}`, boxShadow:accent?`0 4px 20px ${accent}18`:shadow, padding:24, ...style }}>
      {children}
    </div>
  );
}

function StatCard({ icon:Icon, label, value, sub, color, trend, compact }) {
  return (
    <div style={{ background:`linear-gradient(135deg,${color}18,${color}06)`, border:`1.5px solid ${color}33`, borderRadius:20, padding:compact?"16px 18px":"22px 24px", boxShadow:`0 4px 20px ${color}12`, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute",top:-18,right:-18,width:70,height:70,borderRadius:"50%",background:`${color}18` }}/>
      <div style={{ display:"flex",alignItems:"center",gap:9,marginBottom:10 }}>
        <div style={{ background:`${color}22`,borderRadius:11,padding:8 }}><Icon size={17} color={color}/></div>
        <span style={{ color:T.textSoft,fontSize:12,fontWeight:700 }}>{label}</span>
      </div>
      <div style={{ fontSize:compact?24:30,fontWeight:900,color:T.text,fontFamily:"'Playfair Display',serif",lineHeight:1 }}>{value}</div>
      {sub && <div style={{ color:T.textMute,fontSize:11,marginTop:6 }}>{sub}</div>}
      {trend && <div style={{ color:trend>0?T.success:T.error,fontSize:11,fontWeight:700,marginTop:6 }}>{trend>0?"▲":"▼"} {Math.abs(trend)}% from last sem</div>}
    </div>
  );
}

function SecTitle({ children, icon:Icon, color }) {
  return (
    <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:16 }}>
      {Icon && <Icon size={16} color={color||T.primary}/>}
      <h2 style={{ margin:0,fontSize:15,fontWeight:800,color:T.text,fontFamily:"'Playfair Display',serif" }}>{children}</h2>
    </div>
  );
}

function Pill({ children, color }) {
  return <span style={{ padding:"3px 11px",borderRadius:20,fontSize:11,fontWeight:700,background:`${color}1A`,color,border:`1px solid ${color}35` }}>{children}</span>;
}

const TTip = p => <Tooltip {...p} contentStyle={{ background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,boxShadow:shadow,fontSize:12 }}/>;
const inSt = { padding:"11px 14px",background:T.bg,border:`1.5px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:13,outline:"none",width:"100%",boxSizing:"border-box",fontFamily:"inherit" };

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ compact }) {
  const [dept, setDept] = useState("All");
  const f = dept === "All" ? STUDENTS : STUDENTS.filter(s => s.dept === dept);
  const eligible = f.filter(s => s.eligible).length;
  const withArr  = f.filter(s => s.arrears > 0).length;

  const deptData = DEPTS.map(d => {
    const ds = STUDENTS.filter(s => s.dept === d);
    return { dept:d, avgCGPA:avg(ds.map(s=>s.cgpa)), eligible:ds.filter(s=>s.eligible).length, arrears:ds.filter(s=>s.arrears>0).length };
  });
  const yearArr = YEARS.map(y => {
    const ys = f.filter(s => s.year === y);
    return { year:y.replace(" Year",""), count:ys.filter(s=>s.arrears>0).length };
  });
  const cgpaBuckets = [
    {range:"<6",  count:f.filter(s=>s.cgpa<6).length},
    {range:"6–7", count:f.filter(s=>s.cgpa>=6&&s.cgpa<7).length},
    {range:"7–8", count:f.filter(s=>s.cgpa>=7&&s.cgpa<8).length},
    {range:"8–9", count:f.filter(s=>s.cgpa>=8&&s.cgpa<9).length},
    {range:"9+",  count:f.filter(s=>s.cgpa>=9).length},
  ];
  const eligPie = [{name:"Eligible",value:eligible},{name:"Not Eligible",value:f.length-eligible}];
  const COLS = [T.primary, T.secondary, T.success, T.warning, T.error];

  return (
    <div>
      {/* Welcome */}
      <div style={{ background:`linear-gradient(135deg,${T.primary},${T.secondary})`,borderRadius:20,padding:compact?"18px 20px":"22px 28px",marginBottom:24,position:"relative",overflow:"hidden" }}>
        <div style={{ position:"absolute",top:-30,right:-30,width:160,height:160,borderRadius:"50%",background:"rgba(255,255,255,0.08)" }}/>
        <div style={{ position:"relative",zIndex:1 }}>
          <div style={{ fontSize:compact?18:22,fontWeight:900,color:"#fff",fontFamily:"'Playfair Display',serif",marginBottom:4 }}>Good {new Date().getHours()<12?"Morning":"Afternoon"} 👋</div>
          <div style={{ color:"rgba(255,255,255,0.8)",fontSize:13 }}>AY 2024–25 · {new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</div>
        </div>
      </div>

      {/* Dept filters */}
      <div style={{ display:"flex",gap:8,marginBottom:22,flexWrap:"wrap" }}>
        {["All",...DEPTS].map(d => (
          <button key={d} onClick={()=>setDept(d)} style={{ padding:"6px 16px",borderRadius:20,border:`1.5px solid ${dept===d?(DC[d]||T.primary):T.border}`,background:dept===d?`${DC[d]||T.primary}15`:"transparent",color:dept===d?(DC[d]||T.primary):T.textSoft,cursor:"pointer",fontSize:12,fontWeight:700,transition:"all 0.2s",fontFamily:"inherit" }}>{d}</button>
        ))}
      </div>

      {/* KPI row */}
      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr 1fr":"repeat(4,1fr)",gap:14,marginBottom:22 }}>
        <StatCard icon={Users}         label="Total Students"  value={f.length}                       sub={`${DEPTS.length} departments`} color={T.secondary} trend={2.4}  compact={compact}/>
        <StatCard icon={Award}         label="Campus Eligible" value={eligible}                        sub={`${pct(eligible,f.length)}%`}  color={T.success}   trend={1.2}  compact={compact}/>
        <StatCard icon={AlertTriangle} label="Have Arrears"    value={withArr}                         sub={`${pct(withArr,f.length)}%`}   color={T.error}     trend={-3.1} compact={compact}/>
        <StatCard icon={Star}          label="Average CGPA"    value={avg(f.map(s=>s.cgpa))}           sub="All years"                     color={T.primary}   trend={0.8}  compact={compact}/>
      </div>

      {/* Charts row 1 */}
      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr":"2fr 1fr",gap:16,marginBottom:16 }}>
        <Card>
          <SecTitle icon={BarChart2} color={T.secondary}>Department Academic Overview</SecTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData} barSize={compact?10:14} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="dept" tick={{fill:T.textSoft,fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.textSoft,fontSize:10}} axisLine={false} tickLine={false}/>
              <TTip/>
              <Legend wrapperStyle={{fontSize:11,color:T.textSoft}}/>
              <Bar dataKey="avgCGPA"  name="Avg CGPA"    fill={T.secondary} radius={[6,6,0,0]}/>
              <Bar dataKey="eligible" name="Eligible"    fill={T.success}  radius={[6,6,0,0]}/>
              <Bar dataKey="arrears"  name="With Arrears" fill={T.error} radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card accent={T.success}>
          <SecTitle icon={Target} color={T.success}>Eligibility Split</SecTitle>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={eligPie} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" paddingAngle={4}>
                <Cell fill={T.success}/><Cell fill={`${T.error}90`}/>
              </Pie>
              <TTip/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex",justifyContent:"center",gap:20,marginTop:4 }}>
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:26,fontWeight:900,color:T.success,fontFamily:"'Playfair Display',serif" }}>{pct(eligible,f.length)}%</div>
              <div style={{ fontSize:11,color:T.textMute }}>Eligible</div>
            </div>
            <div style={{ width:1,background:T.border }}/>
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:26,fontWeight:900,color:T.secondary,fontFamily:"'Playfair Display',serif" }}>{eligible}</div>
              <div style={{ fontSize:11,color:T.textMute }}>Students</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr":"repeat(3,1fr)",gap:16 }}>
        <Card>
          <SecTitle icon={TrendingUp} color={T.primary}>CGPA Distribution</SecTitle>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={cgpaBuckets} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="range" tick={{fill:T.textSoft,fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.textSoft,fontSize:10}} axisLine={false} tickLine={false}/>
              <TTip/>
              <Bar dataKey="count" name="Students" radius={[6,6,0,0]}>{cgpaBuckets.map((_,i)=><Cell key={i} fill={COLS[i]}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SecTitle icon={AlertTriangle} color={T.warning}>Year-wise Arrears</SecTitle>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={yearArr}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={T.error} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={T.error} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="year" tick={{fill:T.textSoft,fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.textSoft,fontSize:10}} axisLine={false} tickLine={false}/>
              <TTip/>
              <Area type="monotone" dataKey="count" name="Arrear Students" stroke={T.error} fill="url(#gA)" strokeWidth={2.5} dot={{fill:T.error,r:4,stroke:"#fff",strokeWidth:2}}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SecTitle icon={UserCheck} color={T.secondary}>Attendance Risk</SecTitle>
          <div style={{ display:"flex",flexDirection:"column",gap:13,marginTop:4 }}>
            {[
              {label:"Critical (<60%)",   count:STUDENTS.filter(s=>s.att<60).length,   color:T.error},
              {label:"At Risk (60–75%)",  count:STUDENTS.filter(s=>s.att>=60&&s.att<75).length, color:T.warning},
              {label:"Good (75–85%)",     count:STUDENTS.filter(s=>s.att>=75&&s.att<85).length, color:T.secondary},
              {label:"Excellent (85%+)",  count:STUDENTS.filter(s=>s.att>=85).length,   color:T.success},
            ].map(({label,count,color}) => (
              <div key={label}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                  <span style={{ color:T.textSoft,fontSize:11,fontWeight:600 }}>{label}</span>
                  <span style={{ color,fontWeight:800,fontSize:13 }}>{count}</span>
                </div>
                <div style={{ height:7,borderRadius:6,background:T.border }}>
                  <div style={{ height:"100%",borderRadius:6,width:`${pct(count,STUDENTS.length)}%`,background:`linear-gradient(90deg,${color}88,${color})` }}/>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── STUDENT LIST ──────────────────────────────────────────────────────────────
function StudentList({ compact }) {
  const [search,  setSearch]  = useState("");
  const [dept,    setDept]    = useState("All");
  const [year,    setYear]    = useState("All");
  const [sortKey, setSortKey] = useState("cgpa");
  const [sortDir, setSortDir] = useState(-1);
  const [page,    setPage]    = useState(0);
  const PER = compact ? 8 : 15;

  const rows = useMemo(() =>
    STUDENTS
      .filter(s => dept === "All" || s.dept === dept)
      .filter(s => year === "All" || s.year === year)
      .filter(s => s.id.toLowerCase().includes(search.toLowerCase()))
      .sort((a,b) => sortDir * (a[sortKey] > b[sortKey] ? 1 : -1))
  , [search, dept, year, sortKey, sortDir]);

  const pages = Math.ceil(rows.length / PER);
  const pg = rows.slice(page * PER, (page+1) * PER);
  const sort = k => { setSortKey(k); setSortDir(k === sortKey ? -sortDir : -1); setPage(0); };

  const Th = ({k, label}) => (
    <th onClick={()=>sort(k)} style={{ padding:"11px 14px",textAlign:"left",fontSize:11,color:sortKey===k?T.primary:T.textSoft,fontWeight:800,cursor:"pointer",whiteSpace:"nowrap",textTransform:"uppercase",letterSpacing:0.5,borderBottom:`1.5px solid ${T.border}`,background:T.bg }}>
      {label}{sortKey===k ? (sortDir>0?" ↑":" ↓") : ""}
    </th>
  );

  return (
    <div>
      <div style={{ display:"flex",gap:10,marginBottom:20,flexWrap:"wrap" }}>
        <div style={{ position:"relative",flex:1,minWidth:180 }}>
          <Search size={14} color={T.textMute} style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}/>
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}} placeholder="Search by ID…" style={{...inSt,paddingLeft:36}}/>
        </div>
        <select value={dept} onChange={e=>{setDept(e.target.value);setPage(0);}} style={{...inSt,width:"auto",cursor:"pointer"}}>
          {["All",...DEPTS].map(o=><option key={o}>{o}</option>)}
        </select>
        <select value={year} onChange={e=>{setYear(e.target.value);setPage(0);}} style={{...inSt,width:"auto",cursor:"pointer"}}>
          {["All",...YEARS].map(o=><option key={o}>{o}</option>)}
        </select>
        <div style={{ display:"flex",alignItems:"center",padding:"0 14px",borderRadius:12,background:`${T.primary}12`,color:T.primary,fontSize:12,fontWeight:800 }}>{rows.length} students</div>
      </div>

      <Card style={{ padding:0,overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",minWidth:compact?520:700 }}>
            <thead>
              <tr>
                <Th k="id"      label="ID"/>
                {!compact && <Th k="dept" label="Dept"/>}
                <Th k="year"    label="Year"/>
                <Th k="cgpa"    label="CGPA"/>
                <Th k="arrears" label="Arrears"/>
                <Th k="att"     label="Attendance"/>
                <th style={{ padding:"11px 14px",fontSize:11,color:T.textSoft,fontWeight:800,textTransform:"uppercase",letterSpacing:0.5,borderBottom:`1.5px solid ${T.border}`,background:T.bg }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {pg.map((s,i) => (
                <tr key={s.id} style={{ borderBottom:`1px solid ${T.border}`,background:i%2===0?T.surface:T.bg }}>
                  <td style={{ padding:"10px 14px",color:T.primary,fontWeight:700,fontSize:12 }}>{s.id}</td>
                  {!compact && <td style={{ padding:"10px 14px" }}><Pill color={DC[s.dept]}>{s.dept}</Pill></td>}
                  <td style={{ padding:"10px 14px",color:T.textSoft,fontSize:12 }}>{s.year.replace(" Year","Y")}</td>
                  <td style={{ padding:"10px 14px",fontWeight:800,fontSize:13,color:s.cgpa>=8?T.success:s.cgpa>=6.5?T.secondary:s.cgpa>=6?T.warning:T.error }}>{s.cgpa}</td>
                  <td style={{ padding:"10px 14px",fontWeight:700,color:s.arrears===0?T.success:s.arrears<=2?T.warning:T.error }}>{s.arrears}</td>
                  <td style={{ padding:"10px 14px" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                      <div style={{ width:compact?40:56,height:6,borderRadius:4,background:T.border,flexShrink:0 }}>
                        <div style={{ height:"100%",borderRadius:4,width:`${s.att}%`,background:s.att>=75?T.success:T.error }}/>
                      </div>
                      <span style={{ fontSize:11,fontWeight:700,color:s.att>=75?T.success:T.error }}>{s.att}%</span>
                    </div>
                  </td>
                  <td style={{ padding:"10px 14px" }}>
                    {s.eligible
                      ? <span style={{ display:"flex",alignItems:"center",gap:4,color:T.success,fontSize:11,fontWeight:700 }}><CheckCircle size={12}/>Eligible</span>
                      : <span style={{ display:"flex",alignItems:"center",gap:4,color:T.error,fontSize:11,fontWeight:700 }}><XCircle size={12}/>Not Eligible</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",borderTop:`1px solid ${T.border}`,background:T.bg }}>
          <span style={{ color:T.textMute,fontSize:12 }}>Page {page+1} of {pages||1}</span>
          <div style={{ display:"flex",gap:6 }}>
            {[...Array(Math.min(pages,5))].map((_,i) => (
              <button key={i} onClick={()=>setPage(i)} style={{ width:30,height:30,borderRadius:8,border:`1.5px solid ${page===i?T.primary:T.border}`,background:page===i?T.primary:"transparent",color:page===i?"#fff":T.textSoft,cursor:"pointer",fontSize:12,fontWeight:800,fontFamily:"inherit" }}>{i+1}</button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

// ── CAMPUS ELIGIBILITY ────────────────────────────────────────────────────────
function CampusEligibility({ compact }) {
  const [crit, setCrit] = useState({ minCGPA:6.5, maxArrears:0, minAttendance:75 });
  const results  = useMemo(() => STUDENTS.map(s => ({ ...s, eligible:s.cgpa>=crit.minCGPA&&s.arrears<=crit.maxArrears&&s.att>=crit.minAttendance })), [crit]);
  const eligible = results.filter(s => s.eligible);
  const deptBreak = DEPTS.map(d => ({ dept:d, total:STUDENTS.filter(s=>s.dept===d).length, eligible:eligible.filter(s=>s.dept===d).length }));

  return (
    <div>
      <Card accent={T.primary} style={{ marginBottom:22 }}>
        <SecTitle icon={Target} color={T.primary}>Eligibility Criteria</SecTitle>
        <div style={{ display:"grid",gridTemplateColumns:compact?"1fr":"repeat(3,1fr)",gap:20 }}>
          {[
            {key:"minCGPA",       label:"Min CGPA",          min:0,  max:10,  step:0.1, color:T.secondary},
            {key:"maxArrears",    label:"Max Arrears",        min:0,  max:10,  step:1,   color:T.error},
            {key:"minAttendance", label:"Min Attendance %",   min:0,  max:100, step:1,   color:T.success},
          ].map(({key,label,min,max,step,color}) => (
            <div key={key}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}>
                <span style={{ color:T.textSoft,fontSize:12,fontWeight:700 }}>{label}</span>
                <span style={{ color,fontWeight:900,fontSize:22,fontFamily:"'Playfair Display',serif" }}>{crit[key]}</span>
              </div>
              <input type="range" min={min} max={max} step={step} value={crit[key]}
                onChange={e=>setCrit(p=>({...p,[key]:+e.target.value}))}
                style={{ width:"100%",accentColor:color,cursor:"pointer" }}/>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr 1fr":"repeat(4,1fr)",gap:14,marginBottom:22 }}>
        <StatCard icon={CheckCircle} label="Eligible"     value={eligible.length}                       color={T.success}   compact={compact}/>
        <StatCard icon={XCircle}     label="Not Eligible" value={results.length-eligible.length}         color={T.error}     compact={compact}/>
        <StatCard icon={Users}       label="Rate"         value={`${pct(eligible.length,results.length)}%`} color={T.secondary} compact={compact}/>
        <StatCard icon={Star}        label="Avg CGPA"     value={avg(eligible.map(s=>s.cgpa))}           color={T.primary}   compact={compact}/>
      </div>

      <Card>
        <SecTitle icon={BarChart2} color={T.success}>Department Breakdown</SecTitle>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={deptBreak} barSize={compact?12:22} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
            <XAxis dataKey="dept" tick={{fill:T.textSoft,fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:T.textSoft,fontSize:10}} axisLine={false} tickLine={false}/>
            <TTip/>
            <Legend wrapperStyle={{fontSize:11,color:T.textSoft}}/>
            <Bar dataKey="total"    name="Total"    fill={`${T.secondary}44`} radius={[6,6,0,0]}/>
            <Bar dataKey="eligible" name="Eligible" fill={T.success}       radius={[6,6,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

// ── MARKS UPLOAD ──────────────────────────────────────────────────────────────
function MarksUpload({ compact }) {
  const [dragging,  setDragging]  = useState(false);
  const [files,     setFiles]     = useState([]);
  const [tab,       setTab]       = useState("bulk");
  const [manual,    setManual]    = useState({id:"",dept:"CSE",year:"I Year",sem:"1",sub1:"",sub2:"",sub3:"",sub4:"",sub5:"",sub6:""});
  const [submitted, setSubmitted] = useState([]);

  const addFiles = list => setFiles(f => [...f, ...Array.from(list)]);

  return (
    <div>
      <div style={{ display:"flex",gap:4,marginBottom:22,background:T.bg,borderRadius:14,padding:4,width:"fit-content",border:`1.5px solid ${T.border}` }}>
        {[["bulk","📂 Bulk Upload"],["manual","✏️ Manual Entry"]].map(([k,v]) => (
          <button key={k} onClick={()=>setTab(k)} style={{ padding:"8px 20px",borderRadius:11,border:"none",cursor:"pointer",fontSize:13,background:tab===k?T.surface:"transparent",color:tab===k?T.primary:T.textSoft,fontWeight:700,transition:"all 0.2s",boxShadow:tab===k?shadow:"none",fontFamily:"inherit" }}>{v}</button>
        ))}
      </div>

      {tab === "bulk" ? (
        <div>
          <div
            onDragOver={e=>{e.preventDefault();setDragging(true);}}
            onDragLeave={()=>setDragging(false)}
            onDrop={e=>{e.preventDefault();setDragging(false);addFiles(e.dataTransfer.files);}}
            style={{ border:`2.5px dashed ${dragging?T.primary:T.border}`,borderRadius:20,padding:compact?"36px 20px":"60px",textAlign:"center",background:dragging?`${T.primary}06`:T.bg,transition:"all 0.3s",cursor:"pointer" }}>
            <div style={{ width:70,height:70,borderRadius:20,background:`${T.secondary}18`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px" }}>
              <Upload size={30} color={dragging?T.primary:T.secondary}/>
            </div>
            <div style={{ color:T.text,fontSize:18,fontWeight:800,fontFamily:"'Playfair Display',serif",marginBottom:8 }}>{dragging?"Drop it here!":"Drag & drop CSV or Excel files"}</div>
            <div style={{ color:T.textMute,fontSize:13,marginBottom:22 }}>CSV, XLSX, XLS — max 10MB</div>
            <label style={{ padding:"11px 30px",background:`linear-gradient(135deg,${T.primary},${T.secondary})`,borderRadius:14,color:"#fff",cursor:"pointer",fontSize:14,fontWeight:800,boxShadow:`0 6px 18px ${T.primary}40` }}>
              Browse Files
              <input type="file" multiple accept=".csv,.xlsx,.xls" style={{display:"none"}} onChange={e=>addFiles(e.target.files)}/>
            </label>
          </div>

          {files.length > 0 && (
            <Card style={{ marginTop:18 }}>
              <SecTitle icon={FileText} color={T.primary}>Queued Files</SecTitle>
              {files.map((f,i) => (
                <div key={i} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 16px",background:T.bg,borderRadius:12,marginBottom:8,border:`1px solid ${T.border}` }}>
                  <div style={{ width:36,height:36,borderRadius:10,background:`${T.primary}18`,display:"flex",alignItems:"center",justifyContent:"center" }}><FileText size={16} color={T.primary}/></div>
                  <span style={{ flex:1,color:T.text,fontSize:13,fontWeight:600 }}>{f.name}</span>
                  <span style={{ color:T.textMute,fontSize:12 }}>{(f.size/1024).toFixed(1)} KB</span>
                  <Pill color={T.success}>Ready</Pill>
                </div>
              ))}
              <button onClick={()=>setFiles([])} style={{ marginTop:12,padding:"10px 28px",background:`linear-gradient(135deg,${T.success},${T.secondary})`,border:"none",borderRadius:12,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:800,fontFamily:"inherit" }}>Process All Files</button>
            </Card>
          )}
        </div>
      ) : (
        <div>
          <Card style={{ marginBottom:18 }}>
            <SecTitle icon={Users} color={T.secondary}>Student Details</SecTitle>
            <div style={{ display:"grid",gridTemplateColumns:compact?"1fr":"repeat(3,1fr)",gap:14 }}>
              <div>
                <label style={{ color:T.textSoft,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:6 }}>Student ID</label>
                <input style={inSt} placeholder="e.g. CSE1001" value={manual.id} onChange={e=>setManual(p=>({...p,id:e.target.value}))}/>
              </div>
              {[["dept","Department",DEPTS],["year","Year",YEARS],["sem","Semester",[1,2,3,4,5,6,7,8]]].map(([k,lbl,opts]) => (
                <div key={k}>
                  <label style={{ color:T.textSoft,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:6 }}>{lbl}</label>
                  <select style={inSt} value={manual[k]} onChange={e=>setManual(p=>({...p,[k]:e.target.value}))}>
                    {opts.map(o=><option key={o}>{typeof o==="number"?`Semester ${o}`:o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </Card>
          <Card style={{ marginBottom:18 }}>
            <SecTitle icon={BookOpen} color={T.primary}>Subject Marks (out of 100)</SecTitle>
            <div style={{ display:"grid",gridTemplateColumns:compact?"1fr 1fr":"repeat(3,1fr)",gap:14 }}>
              {[1,2,3,4,5,6].map(i => (
                <div key={i}>
                  <label style={{ color:T.textSoft,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,display:"block",marginBottom:6 }}>Subject {i}</label>
                  <input type="number" min={0} max={100} style={inSt} placeholder="0–100" value={manual[`sub${i}`]} onChange={e=>setManual(p=>({...p,[`sub${i}`]:e.target.value}))}/>
                </div>
              ))}
            </div>
          </Card>
          <button
            onClick={()=>{ setSubmitted(p=>[...p,{...manual,ts:new Date().toLocaleTimeString()}]); setManual({id:"",dept:"CSE",year:"I Year",sem:"1",sub1:"",sub2:"",sub3:"",sub4:"",sub5:"",sub6:""}); }}
            style={{ padding:"12px 36px",background:`linear-gradient(135deg,${T.primary},${T.secondary})`,border:"none",borderRadius:14,color:"#fff",fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>
            Submit Marks
          </button>
          {submitted.map((s,i) => (
            <div key={i} style={{ marginTop:10,padding:"12px 16px",background:`${T.success}10`,border:`1.5px solid ${T.success}35`,borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <span style={{ color:T.text,fontWeight:700,fontSize:13 }}>{s.dept} · {s.year} · Sem {s.sem}{s.id&&` · ${s.id}`}</span>
              <span style={{ color:T.textMute,fontSize:12 }}>✓ {s.ts}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── ATTENDANCE ────────────────────────────────────────────────────────────────
function Attendance({ compact }) {
  const deptData = DEPTS.map(d => ({
    dept:d,
    avg:avg(STUDENTS.filter(s=>s.dept===d).map(s=>s.att)),
    below75:STUDENTS.filter(s=>s.dept===d&&s.att<75).length,
    above90:STUDENTS.filter(s=>s.dept===d&&s.att>=90).length,
  }));
  const low = STUDENTS.filter(s=>s.att<75).sort((a,b)=>a.att-b.att).slice(0,12);

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr 1fr":"repeat(4,1fr)",gap:14,marginBottom:22 }}>
        <StatCard icon={UserCheck}     label="Avg Attendance"    value={`${avg(STUDENTS.map(s=>s.att))}%`}   color={T.secondary} compact={compact}/>
        <StatCard icon={AlertTriangle} label="Defaulters (<75%)" value={STUDENTS.filter(s=>s.att<75).length} color={T.error}     compact={compact}/>
        <StatCard icon={CheckCircle}   label="Above 90%"         value={STUDENTS.filter(s=>s.att>=90).length} color={T.success}   compact={compact}/>
        <StatCard icon={Users}         label="Total"             value={STUDENTS.length}                       color={T.primary}   compact={compact}/>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr":"3fr 2fr",gap:16,marginBottom:16 }}>
        <Card>
          <SecTitle icon={BarChart2} color={T.secondary}>Department Attendance</SecTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData} barSize={compact?10:14} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="dept" tick={{fill:T.textSoft,fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.textSoft,fontSize:10}} axisLine={false} tickLine={false}/>
              <TTip/>
              <Legend wrapperStyle={{fontSize:11,color:T.textSoft}}/>
              <Bar dataKey="avg"     name="Avg %"  fill={T.secondary} radius={[6,6,0,0]}/>
              <Bar dataKey="below75" name="<75%"   fill={T.error} radius={[6,6,0,0]}/>
              <Bar dataKey="above90" name=">90%"   fill={T.success}  radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SecTitle icon={Activity} color={T.warning}>Risk Overview</SecTitle>
          <div style={{ display:"flex",flexDirection:"column",gap:14,marginTop:6 }}>
            {[
              {l:"Critical (<60%)",  n:STUDENTS.filter(s=>s.att<60).length,            c:T.error},
              {l:"At Risk (60–75%)", n:STUDENTS.filter(s=>s.att>=60&&s.att<75).length, c:T.warning},
              {l:"Good (75–85%)",    n:STUDENTS.filter(s=>s.att>=75&&s.att<85).length, c:T.secondary},
              {l:"Excellent (85%+)", n:STUDENTS.filter(s=>s.att>=85).length,            c:T.success},
            ].map(({l,n,c}) => (
              <div key={l}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                  <span style={{ color:T.textSoft,fontSize:12 }}>{l}</span>
                  <span style={{ color:c,fontWeight:800 }}>{n}</span>
                </div>
                <div style={{ height:8,borderRadius:6,background:T.border }}>
                  <div style={{ height:"100%",borderRadius:6,width:`${pct(n,STUDENTS.length)}%`,background:`linear-gradient(90deg,${c}88,${c})` }}/>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card accent={T.error} style={{ padding:0,overflow:"hidden" }}>
        <div style={{ padding:"14px 20px",borderBottom:`1px solid ${T.border}`,background:`${T.error}08`,display:"flex",alignItems:"center",gap:10 }}>
          <AlertTriangle size={15} color={T.error}/>
          <span style={{ fontWeight:800,fontSize:15,color:T.text,fontFamily:"'Playfair Display',serif" }}>Attendance Defaulters</span>
          <Pill color={T.error}>{low.length} shown</Pill>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",minWidth:440 }}>
            <thead>
              <tr>{["Student ID","Dept","Year","Attendance","Shortfall","Action"].map(h => (
                <th key={h} style={{ padding:"10px 14px",textAlign:"left",fontSize:11,color:T.textSoft,fontWeight:800,textTransform:"uppercase",borderBottom:`1.5px solid ${T.border}`,background:T.bg }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {low.map((s,i) => (
                <tr key={s.id} style={{ borderBottom:`1px solid ${T.border}`,background:i%2===0?T.surface:T.bg }}>
                  <td style={{ padding:"10px 14px",color:T.error,fontWeight:700,fontSize:12 }}>{s.id}</td>
                  <td style={{ padding:"10px 14px" }}><Pill color={DC[s.dept]}>{s.dept}</Pill></td>
                  <td style={{ padding:"10px 14px",color:T.textSoft,fontSize:12 }}>{s.year}</td>
                  <td style={{ padding:"10px 14px",color:T.error,fontWeight:800 }}>{s.att}%</td>
                  <td style={{ padding:"10px 14px" }}><Pill color={T.warning}>{(75-s.att).toFixed(1)}% short</Pill></td>
                  <td style={{ padding:"10px 14px" }}>
                    <button style={{ padding:"5px 14px",background:`${T.error}14`,border:`1.5px solid ${T.error}35`,borderRadius:8,color:T.error,cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"inherit" }}>Send Notice</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ── FEE MANAGEMENT ────────────────────────────────────────────────────────────
function FeeManagement({ compact }) {
  const unpaid = STUDENTS.filter(s => !s.paid);
  const total  = unpaid.reduce((a,s) => a+s.feesPending, 0);
  const deptFee = DEPTS.map(d => ({
    dept:d,
    paid:  STUDENTS.filter(s=>s.dept===d&&s.paid).length,
    unpaid:STUDENTS.filter(s=>s.dept===d&&!s.paid).length,
  }));

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr 1fr":"repeat(4,1fr)",gap:14,marginBottom:22 }}>
        <StatCard icon={CheckCircle}   label="Fees Paid"        value={STUDENTS.filter(s=>s.paid).length}                          color={T.success}   compact={compact}/>
        <StatCard icon={AlertTriangle} label="Fees Pending"      value={unpaid.length}                                              color={T.error}     compact={compact}/>
        <StatCard icon={DollarSign}    label="Total Pending"     value={`₹${(total/100000).toFixed(1)}L`}                          color={T.warning}   compact={compact}/>
        <StatCard icon={TrendingUp}    label="Collection Rate"   value={`${pct(STUDENTS.filter(s=>s.paid).length,STUDENTS.length)}%`} color={T.secondary} compact={compact}/>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:compact?"1fr":"2fr 1fr",gap:16,marginBottom:16 }}>
        <Card>
          <SecTitle icon={BarChart2} color={T.warning}>Department-wise Collections</SecTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptFee} barSize={compact?12:22} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="dept" tick={{fill:T.textSoft,fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.textSoft,fontSize:10}} axisLine={false} tickLine={false}/>
              <TTip/>
              <Legend wrapperStyle={{fontSize:11,color:T.textSoft}}/>
              <Bar dataKey="paid"   name="Paid"   fill={T.success}  radius={[6,6,0,0]}/>
              <Bar dataKey="unpaid" name="Unpaid" fill={T.error} radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card accent={T.warning}>
          <SecTitle icon={CreditCard} color={T.warning}>Payment Status</SecTitle>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={[{name:"Paid",value:STUDENTS.filter(s=>s.paid).length},{name:"Unpaid",value:unpaid.length}]} cx="50%" cy="50%" innerRadius={50} outerRadius={74} dataKey="value" paddingAngle={4}>
                <Cell fill={T.success}/><Cell fill={`${T.error}90`}/>
              </Pie>
              <TTip/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign:"center",marginTop:4 }}>
            <div style={{ fontSize:26,fontWeight:900,color:T.success,fontFamily:"'Playfair Display',serif" }}>{pct(STUDENTS.filter(s=>s.paid).length,STUDENTS.length)}%</div>
            <div style={{ fontSize:11,color:T.textMute }}>Collection Rate</div>
          </div>
        </Card>
      </div>

      <Card style={{ padding:0,overflow:"hidden" }}>
        <div style={{ padding:"14px 20px",borderBottom:`1px solid ${T.border}`,background:`${T.warning}08`,display:"flex",alignItems:"center",gap:10 }}>
          <CreditCard size={15} color={T.warning}/>
          <span style={{ fontWeight:800,fontSize:15,color:T.text,fontFamily:"'Playfair Display',serif" }}>Fee Defaulters</span>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse",minWidth:420 }}>
            <thead>
              <tr>{["Student ID","Dept","Year","Pending","Actions"].map(h => (
                <th key={h} style={{ padding:"10px 14px",textAlign:"left",fontSize:11,color:T.textSoft,fontWeight:800,textTransform:"uppercase",borderBottom:`1.5px solid ${T.border}`,background:T.bg }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {unpaid.sort((a,b)=>b.feesPending-a.feesPending).slice(0,12).map((s,i) => (
                <tr key={s.id} style={{ borderBottom:`1px solid ${T.border}`,background:i%2===0?T.surface:T.bg }}>
                  <td style={{ padding:"10px 14px",color:T.error,fontWeight:700,fontSize:12 }}>{s.id}</td>
                  <td style={{ padding:"10px 14px" }}><Pill color={DC[s.dept]}>{s.dept}</Pill></td>
                  <td style={{ padding:"10px 14px",color:T.textSoft,fontSize:12 }}>{s.year}</td>
                  <td style={{ padding:"10px 14px",color:T.warning,fontWeight:800,fontSize:14 }}>₹{s.feesPending.toLocaleString()}</td>
                  <td style={{ padding:"10px 14px" }}>
                    <div style={{ display:"flex",gap:7 }}>
                      <button style={{ padding:"5px 12px",background:`${T.warning}14`,border:`1.5px solid ${T.warning}35`,borderRadius:8,color:T.warning,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"inherit" }}>Remind</button>
                      <button style={{ padding:"5px 12px",background:`${T.success}14`,border:`1.5px solid ${T.success}35`,borderRadius:8,color:T.success,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"inherit" }}>Mark Paid</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ── NAVIGATION CONFIG ─────────────────────────────────────────────────────────
const NAV = [
  {key:"dashboard",  label:"Dashboard",    icon:Home,       color:T.secondary},
  {key:"students",   label:"Students",     icon:Users,      color:T.primary},
  {key:"eligibility",label:"Eligibility",  icon:Award,      color:T.success},
  {key:"marks",      label:"Upload Marks", icon:Upload,     color:T.accent},
  {key:"attendance", label:"Attendance",   icon:Calendar,   color:T.error},
  {key:"fees",       label:"Fees",         icon:CreditCard, color:T.warning},
];
const TITLES = { dashboard:"Academic Overview", students:"Student Records", eligibility:"Campus Eligibility", marks:"Marks Upload", attendance:"Attendance Tracker", fees:"Fee Management" };

// ── APP SHELL ─────────────────────────────────────────────────────────────────
export default function App() {
  const [active,   setActive]   = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const fn = () => setW(window.innerWidth);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const isMobile = w < 768;
  const isTablet = w >= 768 && w < 1100;
  const compact  = isMobile || isTablet;
  const activeN  = NAV.find(n => n.key === active);

  const renderPage = () => {
    switch (active) {
      case "dashboard":   return <Dashboard compact={compact}/>;
      case "students":    return <StudentList compact={compact}/>;
      case "eligibility": return <CampusEligibility compact={compact}/>;
      case "marks":       return <MarksUpload compact={compact}/>;
      case "attendance":  return <Attendance compact={compact}/>;
      case "fees":        return <FeeManagement compact={compact}/>;
      default:            return <Dashboard compact={compact}/>;
    }
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:isMobile?"column":"row", background:T.bg, fontFamily:"'Plus Jakarta Sans',system-ui,sans-serif" }}>

      {/* ── Mobile topbar ── */}
      {isMobile && (
        <div style={{ height:58,background:T.surface,borderBottom:`1.5px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 16px",position:"sticky",top:0,zIndex:200,boxShadow:"0 2px 12px rgba(124,92,191,0.08)" }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${T.primary},${T.secondary})`,display:"flex",alignItems:"center",justifyContent:"center" }}>
              <GraduationCap size={17} color="#fff"/>
            </div>
            <span style={{ fontWeight:900,fontSize:16,color:T.text,fontFamily:"'Playfair Display',serif" }}>AcademiQ</span>
          </div>
          <button onClick={()=>setMenuOpen(p=>!p)} style={{ background:T.bg,border:`1.5px solid ${T.border}`,borderRadius:10,padding:7,cursor:"pointer",color:T.text,display:"flex" }}>
            {menuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      )}

      {/* ── Mobile dropdown menu ── */}
      {isMobile && menuOpen && (
        <div style={{ position:"fixed",inset:0,zIndex:150,top:58 }} onClick={()=>setMenuOpen(false)}>
          <div style={{ background:T.surface,borderBottom:`1.5px solid ${T.border}`,padding:"10px 12px",boxShadow:"0 8px 32px rgba(124,92,191,0.14)" }} onClick={e=>e.stopPropagation()}>
            {NAV.map(({key,label,icon:Icon,color}) => (
              <button key={key} onClick={()=>{setActive(key);setMenuOpen(false);}} style={{ display:"flex",alignItems:"center",gap:12,width:"100%",padding:"12px 16px",borderRadius:12,border:"none",cursor:"pointer",background:active===key?`${color}12`:"transparent",color:active===key?color:T.textSoft,fontWeight:700,fontSize:14,marginBottom:2,fontFamily:"inherit" }}>
                <Icon size={18}/>{label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Sidebar (tablet + desktop) ── */}
      {!isMobile && (
        <div style={{ width:isTablet?72:224,flexShrink:0,background:T.surface,borderRight:`1.5px solid ${T.border}`,display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",overflowY:"auto",boxShadow:"2px 0 16px rgba(124,92,191,0.06)" }}>
          <div style={{ padding:isTablet?"18px 0":"24px 20px 18px",borderBottom:`1.5px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:isTablet?"center":"flex-start",gap:12 }}>
            <div style={{ width:40,height:40,borderRadius:14,flexShrink:0,background:`linear-gradient(135deg,${T.primary},${T.secondary})`,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 14px ${T.primary}40` }}>
              <GraduationCap size={20} color="#fff"/>
            </div>
            {!isTablet && (
              <div>
                <div style={{ fontWeight:900,fontSize:17,color:T.text,fontFamily:"'Playfair Display',serif" }}>AcademiQ</div>
                <div style={{ color:T.textMute,fontSize:11,fontWeight:600 }}>College ERP</div>
              </div>
            )}
          </div>

          {!isTablet && (
            <div style={{ margin:"12px 14px 4px",padding:"8px 12px",borderRadius:12,background:`${T.success}15`,border:`1px solid ${T.success}30`,display:"flex",alignItems:"center",gap:8 }}>
              <div style={{ width:7,height:7,borderRadius:"50%",background:T.success }}/>
              <span style={{ color:T.success,fontSize:11,fontWeight:700 }}>Live · AY 2024–25</span>
            </div>
          )}

          <nav style={{ flex:1,padding:"10px 8px",display:"flex",flexDirection:"column",gap:3 }}>
            {NAV.map(({key,label,icon:Icon,color}) => (
              <button key={key} onClick={()=>setActive(key)}
                style={{ display:"flex",alignItems:"center",gap:isTablet?0:11,justifyContent:isTablet?"center":"flex-start",padding:isTablet?"12px 0":"11px 14px",borderRadius:14,border:"none",cursor:"pointer",width:"100%",background:active===key?`${color}15`:"transparent",color:active===key?color:T.textSoft,fontWeight:700,fontSize:13,fontFamily:"inherit",transition:"all 0.2s",borderLeft:isTablet?"none":`3px solid ${active===key?color:"transparent"}`,position:"relative" }}
                title={isTablet ? label : ""}>
                <Icon size={isTablet?20:17}/>
                {!isTablet && <span>{label}</span>}
                {isTablet && active===key && <div style={{ position:"absolute",right:0,top:"50%",transform:"translateY(-50%)",width:3,height:24,borderRadius:2,background:color }}/>}
              </button>
            ))}
          </nav>

          <div style={{ padding:"12px 8px",borderTop:`1.5px solid ${T.border}` }}>
            <button style={{ display:"flex",alignItems:"center",gap:isTablet?0:10,justifyContent:isTablet?"center":"flex-start",width:"100%",padding:isTablet?"12px 0":"10px 14px",borderRadius:12,border:"none",cursor:"pointer",background:T.bg,color:T.textSoft,fontWeight:600,fontSize:13,fontFamily:"inherit" }}>
              <Settings size={isTablet?20:15}/>{!isTablet && " Settings"}
            </button>
          </div>
        </div>
      )}

      {/* ── Main content ── */}
      <div style={{ flex:1,display:"flex",flexDirection:"column",minWidth:0,paddingBottom:isMobile?64:0 }}>

        {/* Desktop topbar */}
        {!isMobile && (
          <div style={{ height:64,borderBottom:`1.5px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 28px",background:T.surface,flexShrink:0,boxShadow:"0 2px 12px rgba(124,92,191,0.05)",position:"sticky",top:0,zIndex:50 }}>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <div style={{ width:36,height:36,borderRadius:12,background:`${activeN?.color||T.primary}18`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                {activeN && <activeN.icon size={17} color={activeN.color}/>}
              </div>
              <div>
                <h1 style={{ margin:0,fontSize:18,fontWeight:900,color:T.text,fontFamily:"'Playfair Display',serif" }}>{TITLES[active]}</h1>
                <div style={{ color:T.textMute,fontSize:11 }}>AcademiQ · Academic Management</div>
              </div>
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:12 }}>
              <button style={{ position:"relative",background:T.bg,border:`1.5px solid ${T.border}`,borderRadius:11,padding:"8px 11px",cursor:"pointer",color:T.textSoft,display:"flex" }}>
                <Bell size={16}/>
                <span style={{ position:"absolute",top:7,right:7,width:7,height:7,borderRadius:"50%",background:T.error,border:`2px solid ${T.surface}` }}/>
              </button>
              <div style={{ display:"flex",alignItems:"center",gap:10,background:T.bg,border:`1.5px solid ${T.border}`,borderRadius:14,padding:"8px 14px" }}>
                <div style={{ width:30,height:30,borderRadius:9,background:`linear-gradient(135deg,${T.accent},${T.primary})`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:13,fontFamily:"'Playfair Display',serif" }}>A</div>
                <div><div style={{ fontSize:12,fontWeight:700,color:T.text }}>Admin</div><div style={{ fontSize:10,color:T.textMute }}>Administrator</div></div>
              </div>
            </div>
          </div>
        )}

        <div style={{ flex:1,padding:isMobile?"14px":isTablet?"20px":"28px 32px",overflowY:"auto" }}>
          {renderPage()}
        </div>

        {/* Mobile bottom nav */}
        {isMobile && (
          <div style={{ position:"fixed",bottom:0,left:0,right:0,background:T.surface,borderTop:`1.5px solid ${T.border}`,display:"flex",zIndex:100,boxShadow:"0 -4px 20px rgba(124,92,191,0.10)" }}>
            {NAV.map(({key,label,icon:Icon,color}) => (
              <button key={key} onClick={()=>setActive(key)}
                style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"10px 4px 12px",border:"none",cursor:"pointer",background:active===key?`${color}10`:"transparent",color:active===key?color:T.textMute,fontWeight:700,fontSize:9,fontFamily:"inherit",transition:"all 0.2s",borderTop:`2.5px solid ${active===key?color:"transparent"}` }}>
                <Icon size={active===key?20:18} strokeWidth={active===key?2.5:1.8}/>
                {label.split(" ")[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:${T.bg}; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:${T.primary}44; border-radius:4px; }
        button, select, input { font-family:'Plus Jakarta Sans',system-ui,sans-serif; }
        select option { background:${T.surface}; color:${T.text}; }
        tr:hover { background:${T.bg}!important; }
      `}</style>
    </div>
  );
}
