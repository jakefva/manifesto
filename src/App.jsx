import { useState, useEffect, useRef } from "react";

const DECL_CATEGORIES = ["Affirmations", "Power Statements", "Manifestations", "Prayers"];
const DEFAULT_ORDER   = ["Affirmations","Power Statements","Manifestations","Prayers","Goals","Quotes","Scriptures","Gratitude"];

const THEMES = {
  dark:   { name:"Dark",         bg:"#0a0a0a", surface:"#111",    border:"#1e1e1e", input:"#1a1a1a", inputBorder:"#2a2a2a", text:"#fff",    sub:"#555", muted:"#333", badge:"#1a1a1a" },
  light:  { name:"Light",        bg:"#f5f5f5", surface:"#fff",    border:"#e5e5e5", input:"#f0f0f0", inputBorder:"#ddd",    text:"#111",    sub:"#888", muted:"#bbb", badge:"#efefef" },
  purple: { name:"Deep Purple",  bg:"#0d0a1a", surface:"#1a1128", border:"#2e1f4a", input:"#1a1128", inputBorder:"#3b2960", text:"#f0e6ff", sub:"#7c5cbf", muted:"#3b2960", badge:"#1a1128" },
  blue:   { name:"Midnight Blue",bg:"#050d1a", surface:"#0a1628", border:"#0f2040", input:"#0a1628", inputBorder:"#1a3560", text:"#e0f0ff", sub:"#4a7abf", muted:"#0f2040", badge:"#0a1628" },
  green:  { name:"Forest Green", bg:"#061208", surface:"#0d1f10", border:"#163020", input:"#0d1f10", inputBorder:"#224d2a", text:"#e0ffe6", sub:"#4a9460", muted:"#163020", badge:"#0d1f10" },
  rose:   { name:"Rose Gold",    bg:"#1a0d0d", surface:"#241212", border:"#3d1f1f", input:"#241212", inputBorder:"#5c2f2f", text:"#ffe8e8", sub:"#b07070", muted:"#3d1f1f", badge:"#241212" },
};

const COLORS = {
  "Affirmations":     { from:"#7C3AED", to:"#4F46E5" },
  "Power Statements": { from:"#DC2626", to:"#EA580C" },
  "Manifestations":   { from:"#0891B2", to:"#0D9488" },
  "Prayers":          { from:"#D97706", to:"#CA8A04" },
  "Goals":            { from:"#16A34A", to:"#15803D" },
  "Quotes":           { from:"#BE185D", to:"#9D174D" },
  "Scriptures":       { from:"#1D4ED8", to:"#1E40AF" },
  "Gratitude":        { from:"#D97706", to:"#F59E0B" },
};

const ICONS = { "Affirmations":"✦","Power Statements":"⚡","Manifestations":"🌊","Prayers":"🙏","Goals":"🎯","Quotes":"💬","Scriptures":"📖","Gratitude":"🤍" };

const SECTION_DESC = {
  "Affirmations":"I am statements that rewire your mindset",
  "Power Statements":"Bold declarations of who you are",
  "Manifestations":"Speak your future into existence",
  "Prayers":"Words of faith and gratitude to God",
  "Goals":"Keep your vision front and center",
  "Quotes":"Wisdom from those who inspire you",
  "Scriptures":"Scripture to anchor your day",
  "Gratitude":"Start with a thankful heart",
};

const SAMPLE_DECL = {
  "Affirmations":     ["I am confident, capable, and unstoppable.", "I attract abundance in all areas of my life."],
  "Power Statements": ["I dominate every room I walk into.", "My energy is magnetic and my mindset is iron."],
  "Manifestations":   ["My dream life is already mine — I'm just stepping into it.", "Everything I desire flows to me effortlessly."],
  "Prayers":          ["Thank you for another day to grow, serve, and shine.", "Guide my steps and align my purpose today."],
};

const GOAL_STATUSES = ["Not Started","In Progress","Done"];
const STATUS_COLORS = { "Not Started":"#555","In Progress":"#F59E0B","Done":"#16A34A" };
const STATUS_ICONS  = { "Not Started":"○","In Progress":"◑","Done":"●" };

const VIEWS = { HOME:"home",SETUP:"setup",ROUTINE:"routine",DONE:"done",GRATITUDE:"gratitude",SETTINGS:"settings",CALENDAR:"calendar",GOALS:"goals",QUOTES:"quotes",SCRIPTURES:"scriptures" };

const todayKey  = () => new Date().toISOString().slice(0,10);
const formatKey = d  => d.toISOString().slice(0,10);
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WDAYS  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// ── localStorage helpers ──
const ls = {
  get: (k) => { try { const v=localStorage.getItem(k); return v?{value:v}:null; } catch{ return null; } },
  set: (k,v) => { try { localStorage.setItem(k,String(v)); } catch{} },
  del: (k) => { try { localStorage.removeItem(k); } catch{} },
};

function GT({ children, from="#F59E0B", to="#EF4444" }) {
  return <span style={{ background:`linear-gradient(to right,${from},${to})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text" }}>{children}</span>;
}

function Toggle({ on, onChange, t }) {
  return (
    <div onClick={e=>{e.stopPropagation();onChange(!on);}} style={{ width:44,height:24,borderRadius:12,background:on?"linear-gradient(to right,#F59E0B,#EF4444)":t.inputBorder,cursor:"pointer",position:"relative",transition:"background .2s",flexShrink:0 }}>
      <div style={{ position:"absolute",top:3,left:on?23:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left .2s" }}/>
    </div>
  );
}

function PillToggle({ value, onChange, t }) {
  return (
    <div style={{ display:"flex",background:t.input,borderRadius:20,padding:3,gap:2 }}>
      {["repeat","new"].map(opt=>(
        <button key={opt} onClick={()=>onChange(opt)} style={{ padding:"5px 14px",borderRadius:16,border:"none",background:value===opt?"linear-gradient(to right,#F59E0B,#EF4444)":"transparent",color:value===opt?"#000":t.sub,fontWeight:700,fontSize:12,cursor:"pointer" }}>
          {opt==="repeat"?"🔁 Daily":"✨ New Daily"}
        </button>
      ))}
    </div>
  );
}

function Onboarding({ onComplete }) {
  const [step,setStep]         = useState(0);
  const [name,setName]         = useState("");
  const [themeKey,setThemeKey] = useState("dark");
  const [sections,setSections] = useState(new Set(DEFAULT_ORDER));
  const t = THEMES[themeKey];

  const toggleSection=(s)=>{
    setSections(prev=>{ const n=new Set(prev); if(n.has(s)){if(n.size>1)n.delete(s);}else n.add(s); return n; });
  };

  const finish=()=>{
    const order=DEFAULT_ORDER.filter(s=>sections.has(s));
    const sett={}; DEFAULT_ORDER.forEach(c=>sett[c]={enabled:sections.has(c),mode:"repeat"});
    onComplete({name:name.trim(),themeKey,sectionOrder:order,settings:sett});
  };

  const dots=(
    <div style={{ display:"flex",gap:8,marginBottom:32 }}>
      {[0,1,2,3].map(i=>(
        <div key={i} style={{ width:i===step?24:8,height:8,borderRadius:4,background:i===step?"linear-gradient(to right,#F59E0B,#EF4444)":i<step?"#555":t.border,transition:"all .3s" }}/>
      ))}
    </div>
  );

  const slideStyle={ minHeight:"100vh",background:t.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem",fontFamily:"'Segoe UI',sans-serif" };

  if(step===0) return (
    <div style={slideStyle}>
      <div style={{ textAlign:"center",maxWidth:400 }}>
        {dots}
        <div style={{ fontSize:64,marginBottom:16 }}>📜</div>
        <h1 style={{ fontSize:42,fontWeight:900,color:t.text,margin:"0 0 8px",letterSpacing:-1 }}><GT>Manifesto</GT></h1>
        <p style={{ color:t.sub,fontSize:16,margin:"0 0 12px",lineHeight:1.7 }}>Your daily power routine for declaring, believing, and becoming.</p>
        <p style={{ color:t.muted,fontSize:13,margin:"0 0 40px" }}>Let's get you set up in 3 quick steps.</p>
        <button onClick={()=>setStep(1)} style={{ width:"100%",padding:"18px",borderRadius:14,border:"none",background:"linear-gradient(to right,#F59E0B,#EF4444)",color:"#000",fontWeight:900,fontSize:17,cursor:"pointer" }}>Let's Go →</button>
      </div>
    </div>
  );

  if(step===1) return (
    <div style={slideStyle}>
      <div style={{ textAlign:"center",maxWidth:400,width:"100%" }}>
        {dots}
        <div style={{ fontSize:48,marginBottom:16 }}>👋</div>
        <h2 style={{ fontSize:30,fontWeight:900,color:t.text,margin:"0 0 8px" }}>What's your name?</h2>
        <p style={{ color:t.sub,fontSize:14,margin:"0 0 32px" }}>We'll personalize your experience.</p>
        <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&name.trim()&&setStep(2)} placeholder="Enter your first name" autoFocus
          style={{ width:"100%",background:t.input,border:`1px solid ${t.inputBorder}`,borderRadius:14,color:t.text,padding:"16px 18px",fontSize:18,outline:"none",fontFamily:"'Segoe UI',sans-serif",boxSizing:"border-box",textAlign:"center",marginBottom:16 }} />
        <button onClick={()=>setStep(2)} disabled={!name.trim()} style={{ width:"100%",padding:"18px",borderRadius:14,border:"none",background:name.trim()?"linear-gradient(to right,#F59E0B,#EF4444)":"#333",color:name.trim()?"#000":"#666",fontWeight:900,fontSize:17,cursor:name.trim()?"pointer":"not-allowed" }}>Continue →</button>
      </div>
    </div>
  );

  if(step===2) return (
    <div style={{ ...slideStyle,justifyContent:"flex-start",paddingTop:40,overflowY:"auto" }}>
      <div style={{ width:"100%",maxWidth:480 }}>
        {dots}
        <div style={{ textAlign:"center",marginBottom:24 }}>
          <div style={{ fontSize:40,marginBottom:10 }}>✦</div>
          <h2 style={{ fontSize:26,fontWeight:900,color:t.text,margin:"0 0 6px" }}>Choose your sections</h2>
          <p style={{ color:t.sub,fontSize:13,margin:0 }}>Pick what goes into your daily routine.</p>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:24 }}>
          {DEFAULT_ORDER.map(s=>{
            const col=COLORS[s]; const on=sections.has(s);
            return (
              <div key={s} onClick={()=>toggleSection(s)} style={{ background:t.surface,border:`2px solid ${on?col.from:t.border}`,borderRadius:14,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,cursor:"pointer",opacity:on?1:0.5 }}>
                <div style={{ width:36,height:36,borderRadius:10,background:on?`linear-gradient(to bottom right,${col.from},${col.to})`:t.input,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0 }}>{ICONS[s]}</div>
                <div style={{ flex:1 }}>
                  <div style={{ color:t.text,fontWeight:800,fontSize:15 }}>{s}</div>
                  <div style={{ color:t.sub,fontSize:12,marginTop:2 }}>{SECTION_DESC[s]}</div>
                </div>
                <div style={{ width:22,height:22,borderRadius:"50%",border:`2px solid ${on?col.from:t.border}`,background:on?`linear-gradient(to right,${col.from},${col.to})`:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                  {on&&<span style={{ color:"#fff",fontSize:12,fontWeight:900 }}>✓</span>}
                </div>
              </div>
            );
          })}
        </div>
        <button onClick={()=>setStep(3)} style={{ width:"100%",padding:"18px",borderRadius:14,border:"none",background:"linear-gradient(to right,#F59E0B,#EF4444)",color:"#000",fontWeight:900,fontSize:17,cursor:"pointer" }}>
          Continue with {sections.size} section{sections.size!==1?"s":""} →
        </button>
      </div>
    </div>
  );

  if(step===3) return (
    <div style={slideStyle}>
      <div style={{ width:"100%",maxWidth:480 }}>
        {dots}
        <div style={{ textAlign:"center",marginBottom:28 }}>
          <div style={{ fontSize:40,marginBottom:10 }}>🎨</div>
          <h2 style={{ fontSize:26,fontWeight:900,color:t.text,margin:"0 0 6px" }}>Pick your theme</h2>
          <p style={{ color:t.sub,fontSize:13,margin:0 }}>Set the vibe for your morning ritual.</p>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:28 }}>
          {Object.entries(THEMES).map(([key,th])=>(
            <button key={key} onClick={()=>setThemeKey(key)} style={{ padding:"16px 8px",borderRadius:14,border:`2px solid ${themeKey===key?"#F59E0B":th.border}`,background:th.bg,cursor:"pointer" }}>
              <div style={{ display:"flex",gap:4,justifyContent:"center",marginBottom:8 }}>{["#F59E0B","#EF4444","#7C3AED"].map(c=><div key={c} style={{ width:10,height:10,borderRadius:"50%",background:c }}/>)}</div>
              <div style={{ color:th.text,fontSize:12,fontWeight:700 }}>{th.name}</div>
              {themeKey===key&&<div style={{ color:"#F59E0B",fontSize:10,marginTop:4 }}>✓ Active</div>}
            </button>
          ))}
        </div>
        <button onClick={finish} style={{ width:"100%",padding:"18px",borderRadius:14,border:"none",background:"linear-gradient(to right,#F59E0B,#EF4444)",color:"#000",fontWeight:900,fontSize:17,cursor:"pointer" }}>
          🔥 Start My Manifesto
        </button>
      </div>
    </div>
  );

  return null;
}

export default function App() {
  const [view,setView]           = useState(VIEWS.HOME);
  const [loaded,setLoaded]       = useState(false);
  const [onboarded,setOnboarded] = useState(false);
  const [userName,setUserName]   = useState("");
  const [themeKey,setThemeKey]   = useState("dark");
  const [items,setItems]         = useState(()=>{ const i={}; DECL_CATEGORIES.forEach(c=>i[c]=[...SAMPLE_DECL[c]]); return i; });
  const [editCat,setEditCat]     = useState(DECL_CATEGORIES[0]);
  const [newText,setNewText]     = useState("");
  const [flatList,setFlatList]   = useState([]);
  const [idx,setIdx]             = useState(0);
  const [opacity,setOpacity]     = useState(1);
  const [routineMode,setRoutineMode]     = useState("text");
  const [audioPlaying,setAudioPlaying]   = useState(false);
  const [gratitudes,setGratitudes]       = useState({});
  const [gratText,setGratText]           = useState("");
  const [goals,setGoals]                 = useState([]);
  const [newGoal,setNewGoal]             = useState({text:"",category:"",dueDate:""});
  const [goalFilter,setGoalFilter]       = useState("All");
  const [editingGoalId,setEditingGoalId] = useState(null);
  const [editingGoalText,setEditingGoalText] = useState("");
  const [editingItem,setEditingItem]         = useState(null);
  const [editingQuoteId,setEditingQuoteId]   = useState(null);
  const [editingQuote,setEditingQuote]       = useState({text:"",author:""});
  const [editingScriptId,setEditingScriptId] = useState(null);
  const [editingScript,setEditingScript]     = useState({text:"",ref:""});
  const [quotes,setQuotes]       = useState([]);
  const [newQuote,setNewQuote]   = useState({text:"",author:""});
  const [scripts,setScripts]     = useState([]);
  const [newScript,setNewScript] = useState({text:"",ref:""});
  const [scriptSearch,setScriptSearch]   = useState("");
  const [scriptLookup,setScriptLookup]   = useState(null);
  const [scriptLoading,setScriptLoading] = useState(false);
  const [scriptError,setScriptError]     = useState("");
  const [sectionOrder,setSectionOrder]   = useState([...DEFAULT_ORDER]);
  const [settings,setSettings]   = useState(()=>{ const s={}; DEFAULT_ORDER.forEach(c=>s[c]={enabled:true,mode:"repeat"}); return s; });
  const [calDate,setCalDate]     = useState(new Date());
  const [calView,setCalView]     = useState({year:new Date().getFullYear(),month:new Date().getMonth()});
  const [availableVoices,setAvailableVoices] = useState([]);
  const [selectedVoice,setSelectedVoice]     = useState("");
  const [speechRate,setSpeechRate]           = useState(0.85);
  const [reminderEnabled,setReminderEnabled] = useState(false);
  const [reminderTime,setReminderTime]       = useState("07:00");
  const [notifPermission,setNotifPermission] = useState(typeof Notification!=="undefined"?Notification.permission:"denied");
  const [completedDays,setCompletedDays]     = useState({});
  const [toast,setToast]                     = useState("");
  const [showResetConfirm,setShowResetConfirm] = useState(false);
  const [editingName,setEditingName]         = useState(false);
  const [nameInput,setNameInput]             = useState("");
  const reminderInterval = useRef(null);

  const t = THEMES[themeKey]||THEMES.dark;
  const showToast=(msg)=>{ setToast(msg); setTimeout(()=>setToast(""),2500); };

  // voices
  useEffect(()=>{
    const load=()=>{ const v=window.speechSynthesis?.getVoices()||[]; if(v.length){setAvailableVoices(v);if(!selectedVoice)setSelectedVoice(v[0]?.name||"");} };
    load(); window.speechSynthesis?.addEventListener("voiceschanged",load);
    return()=>window.speechSynthesis?.removeEventListener("voiceschanged",load);
  },[]);

  // ── LOAD from localStorage ──
  useEffect(()=>{
    try {
      const keys=["manifesto-onboarded","manifesto-name","manifesto-items","manifesto-goals","manifesto-quotes","manifesto-scripts","manifesto-gratitudes","manifesto-order","manifesto-settings","manifesto-theme","manifesto-voice","manifesto-rate","manifesto-reminder-enabled","manifesto-reminder-time","manifesto-completed-days"];
      const [ob,nm,i,g,q,sc,gr,o,se,th,vo,ra,re,rt,cd]=keys.map(k=>ls.get(k));
      if(ob) setOnboarded(true);
      if(nm) setUserName(nm.value);
      if(i)  setItems(JSON.parse(i.value));
      if(g)  setGoals(JSON.parse(g.value));
      if(q)  setQuotes(JSON.parse(q.value));
      if(sc) setScripts(JSON.parse(sc.value));
      if(gr) setGratitudes(JSON.parse(gr.value));
      if(o)  setSectionOrder(JSON.parse(o.value));
      if(se) setSettings(JSON.parse(se.value));
      if(th) setThemeKey(th.value);
      if(vo) setSelectedVoice(vo.value);
      if(ra) setSpeechRate(parseFloat(ra.value));
      if(re) setReminderEnabled(re.value==="true");
      if(rt) setReminderTime(rt.value);
      if(cd) setCompletedDays(JSON.parse(cd.value));
    } catch(e){ console.error(e); }
    setLoaded(true);
  },[]);

  // ── SAVE to localStorage ──
  useEffect(()=>{ if(loaded) ls.set("manifesto-items",JSON.stringify(items)); },[items,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-goals",JSON.stringify(goals)); },[goals,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-quotes",JSON.stringify(quotes)); },[quotes,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-scripts",JSON.stringify(scripts)); },[scripts,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-gratitudes",JSON.stringify(gratitudes)); },[gratitudes,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-order",JSON.stringify(sectionOrder)); },[sectionOrder,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-settings",JSON.stringify(settings)); },[settings,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-theme",themeKey); },[themeKey,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-voice",selectedVoice); },[selectedVoice,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-rate",String(speechRate)); },[speechRate,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-reminder-enabled",String(reminderEnabled)); },[reminderEnabled,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-reminder-time",reminderTime); },[reminderTime,loaded]);
  useEffect(()=>{ if(loaded) ls.set("manifesto-completed-days",JSON.stringify(completedDays)); },[completedDays,loaded]);

  // reminder
  useEffect(()=>{
    if(reminderInterval.current) clearInterval(reminderInterval.current);
    if(!reminderEnabled||notifPermission!=="granted") return;
    const check=()=>{ const now=new Date(); const [h,m]=reminderTime.split(":").map(Number); if(now.getHours()===h&&now.getMinutes()===m&&now.getSeconds()<30) new Notification("📜 Manifesto",{body:`Good morning${userName?", "+userName:""}! Time to declare your future. 🔥`}); };
    reminderInterval.current=setInterval(check,20000); check();
    return()=>clearInterval(reminderInterval.current);
  },[reminderEnabled,reminderTime,notifPermission,userName]);

  // TTS
  useEffect(()=>{
    if(view===VIEWS.ROUTINE&&routineMode==="audio"&&flatList[idx]){
      const cur=flatList[idx];
      const label=cur.cat==="Quotes"?`${cur.text}${cur.author?`. By ${cur.author}`:""}`:cur.cat==="Scriptures"?`${cur.text}${cur.ref?`. ${cur.ref}`:""}`:cur.text;
      setAudioPlaying(true); speak(label,()=>setAudioPlaying(false));
    }
    return()=>{ if(routineMode==="audio") stop(); };
  },[idx,view,routineMode]);

  // splash
  if(!loaded) return (
    <div style={{ minHeight:"100vh",background:"#0a0a0a",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"'Segoe UI',sans-serif",position:"relative",overflow:"hidden" }}>
      <div style={{ position:"absolute",width:320,height:320,borderRadius:"50%",background:"radial-gradient(circle,#F59E0B22,transparent 70%)",top:"10%",left:"50%",transform:"translateX(-50%)" }}/>
      <div style={{ position:"absolute",width:240,height:240,borderRadius:"50%",background:"radial-gradient(circle,#7C3AED22,transparent 70%)",bottom:"15%",left:"20%" }}/>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes dp{0%,80%,100%{opacity:.2;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}`}</style>
      <div style={{ textAlign:"center",zIndex:1 }}>
        <div style={{ position:"relative",display:"inline-block",marginBottom:24 }}>
          <div style={{ width:90,height:90,borderRadius:"50%",background:"linear-gradient(135deg,#F59E0B,#EF4444)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:44,boxShadow:"0 0 40px #F59E0B55" }}>📜</div>
          <div style={{ position:"absolute",inset:-6,borderRadius:"50%",border:"2px solid transparent",borderTopColor:"#F59E0B",borderRightColor:"#EF4444",animation:"spin 1.5s linear infinite" }}/>
        </div>
        <h1 style={{ fontSize:44,fontWeight:900,margin:"0 0 6px",letterSpacing:-1 }}><GT>Manifesto</GT></h1>
        <p style={{ color:"#555",fontSize:12,letterSpacing:3,textTransform:"uppercase",margin:"0 0 40px" }}>Declare your future. Every morning.</p>
        <div style={{ display:"flex",justifyContent:"center",gap:8 }}>
          {[0,1,2].map(i=><div key={i} style={{ width:8,height:8,borderRadius:"50%",background:"linear-gradient(to right,#F59E0B,#EF4444)",animation:`dp 1.2s ease-in-out ${i*.2}s infinite` }}/>)}
        </div>
      </div>
    </div>
  );

  // onboarding
  if(!onboarded) return (
    <Onboarding onComplete={({name,themeKey:tk,sectionOrder:so,settings:se})=>{
      setUserName(name); setThemeKey(tk); setSectionOrder(so); setSettings(se); setOnboarded(true);
      ls.set("manifesto-onboarded","true"); ls.set("manifesto-name",name);
      ls.set("manifesto-theme",tk); ls.set("manifesto-order",JSON.stringify(so));
      ls.set("manifesto-settings",JSON.stringify(se));
    }}/>
  );

  const speak=(text,onEnd)=>{ if(!window.speechSynthesis)return; window.speechSynthesis.cancel(); const utt=new SpeechSynthesisUtterance(text); utt.rate=speechRate; utt.pitch=1.0; const v=window.speechSynthesis.getVoices().find(v=>v.name===selectedVoice); if(v)utt.voice=v; utt.onend=()=>{ if(onEnd)onEnd(); }; window.speechSynthesis.speak(utt); };
  const stop=()=>window.speechSynthesis?.cancel();

  const updateSetting=(cat,key,val)=>setSettings(p=>({...p,[cat]:{...p[cat],[key]:val}}));
  const moveSection=(from,to)=>{ if(to<0||to>=sectionOrder.length)return; const n=[...sectionOrder];const[it]=n.splice(from,1);n.splice(to,0,it);setSectionOrder(n); };

  const startRoutine=(mode)=>{
    const flat=[];
    sectionOrder.filter(c=>settings[c].enabled).forEach(c=>{
      if(DECL_CATEGORIES.includes(c))items[c].forEach(text=>flat.push({cat:c,text}));
      else if(c==="Goals")     goals.filter(g=>g.status!=="Done").forEach(g=>flat.push({cat:"Goals",text:g.text,status:g.status,category:g.category}));
      else if(c==="Quotes")    quotes.forEach(q=>flat.push({cat:"Quotes",text:q.text,author:q.author}));
      else if(c==="Scriptures")scripts.forEach(s=>flat.push({cat:"Scriptures",text:s.text,ref:s.ref}));
    });
    if(!flat.length)return;
    setRoutineMode(mode); setFlatList(flat); setIdx(0); setOpacity(1); setView(VIEWS.ROUTINE);
  };

  const markDayComplete=(field)=>{ const k=todayKey(); setCompletedDays(prev=>{ const day=prev[k]||{routine:false,gratitude:false}; return {...prev,[k]:{...day,[field]:true}}; }); };
  const isDayComplete=(key)=>{ const d=completedDays[key]; return d&&d.routine&&d.gratitude; };
  const calcStreak=()=>{ let s=0; const today=new Date(); for(let i=0;i<365;i++){ const d=new Date(today); d.setDate(d.getDate()-i); if(isDayComplete(formatKey(d)))s++; else if(i>0)break; } return s; };
  const currentStreak=calcStreak();
  const todayComplete=isDayComplete(todayKey());
  const todayStatus={ routine:completedDays[todayKey()]?.routine||false,gratitude:completedDays[todayKey()]?.gratitude||false };

  const next=()=>{ stop(); setOpacity(0); setTimeout(()=>{ if(idx+1>=flatList.length){markDayComplete("routine");setView(VIEWS.DONE);}else{setIdx(i=>i+1);setOpacity(1);} },300); };
  const addItem=()=>{ if(!newText.trim())return; setItems(p=>({...p,[editCat]:[...p[editCat],newText.trim()]})); setNewText(""); };
  const removeItem=(cat,i)=>setItems(p=>({...p,[cat]:p[cat].filter((_,j)=>j!==i)}));
  const addGratitude=()=>{ if(!gratText.trim())return; const k=todayKey(); setGratitudes(p=>({...p,[k]:[...(p[k]||[]),gratText.trim()]})); setGratText(""); markDayComplete("gratitude"); };
  const addGoal=()=>{ if(!newGoal.text.trim())return; setGoals(p=>[...p,{id:Date.now(),text:newGoal.text.trim(),status:"Not Started",category:newGoal.category.trim()||"General",dueDate:newGoal.dueDate}]); setNewGoal({text:"",category:"",dueDate:""}); };
  const cycleStatus=id=>setGoals(p=>p.map(g=>g.id===id?{...g,status:GOAL_STATUSES[(GOAL_STATUSES.indexOf(g.status)+1)%3]}:g));
  const removeGoal=id=>setGoals(p=>p.filter(g=>g.id!==id));
  const startEditGoal=(g)=>{ setEditingGoalId(g.id); setEditingGoalText(g.text); };
  const saveEditGoal=(id)=>{ if(!editingGoalText.trim())return; setGoals(p=>p.map(g=>g.id===id?{...g,text:editingGoalText.trim()}:g)); setEditingGoalId(null); };
  const startEditItem=(cat,i,text)=>setEditingItem({cat,idx:i,text});
  const saveEditItem=()=>{ if(!editingItem||!editingItem.text.trim())return; setItems(p=>({...p,[editingItem.cat]:p[editingItem.cat].map((tx,i)=>i===editingItem.idx?editingItem.text.trim():tx)})); setEditingItem(null); };
  const addQuote=()=>{ if(!newQuote.text.trim())return; setQuotes(p=>[...p,{id:Date.now(),text:newQuote.text.trim(),author:newQuote.author.trim()}]); setNewQuote({text:"",author:""}); };
  const removeQuote=id=>setQuotes(p=>p.filter(q=>q.id!==id));
  const startEditQuote=(q)=>{ setEditingQuoteId(q.id); setEditingQuote({text:q.text,author:q.author}); };
  const saveEditQuote=(id)=>{ if(!editingQuote.text.trim())return; setQuotes(p=>p.map(q=>q.id===id?{...q,...editingQuote}:q)); setEditingQuoteId(null); };
  const addScript=(txt,ref)=>{ const tx=txt??newScript.text.trim(); const rf=ref??newScript.ref.trim(); if(!tx)return; setScripts(p=>[...p,{id:Date.now(),text:tx,ref:rf}]); if(!txt)setNewScript({text:"",ref:""}); };
  const removeScript=id=>setScripts(p=>p.filter(s=>s.id!==id));
  const startEditScript=(s)=>{ setEditingScriptId(s.id); setEditingScript({text:s.text,ref:s.ref}); };
  const saveEditScript=(id)=>{ if(!editingScript.text.trim())return; setScripts(p=>p.map(s=>s.id===id?{...s,...editingScript}:s)); setEditingScriptId(null); };
  const copyGratitude=(g)=>{ const text=`🤍 Today I am grateful for...\n\n"${g}"\n\n— via Manifesto App`; navigator.clipboard.writeText(text).then(()=>showToast("Copied to clipboard!")).catch(()=>showToast("Couldn't copy")); };
  const saveName=()=>{ if(!nameInput.trim())return; setUserName(nameInput.trim()); ls.set("manifesto-name",nameInput.trim()); setEditingName(false); showToast("Name updated!"); };

  const resetAllData=()=>{
    ["manifesto-onboarded","manifesto-name","manifesto-items","manifesto-goals","manifesto-quotes","manifesto-scripts","manifesto-gratitudes","manifesto-order","manifesto-settings","manifesto-theme","manifesto-voice","manifesto-rate","manifesto-reminder-enabled","manifesto-reminder-time","manifesto-completed-days"].forEach(k=>ls.del(k));
    setOnboarded(false); setUserName(""); setItems(()=>{ const i={}; DECL_CATEGORIES.forEach(c=>i[c]=[...SAMPLE_DECL[c]]); return i; });
    setGoals([]); setQuotes([]); setScripts([]); setGratitudes({}); setSectionOrder([...DEFAULT_ORDER]);
    setSettings(()=>{ const s={}; DEFAULT_ORDER.forEach(c=>s[c]={enabled:true,mode:"repeat"}); return s; });
    setThemeKey("dark"); setReminderEnabled(false); setReminderTime("07:00"); setCompletedDays({});
    setShowResetConfirm(false); setView(VIEWS.HOME);
  };

  // ── Scripture lookup via /api/scripture proxy ──
  const lookupScripture=async()=>{
    if(!scriptSearch.trim())return;
    setScriptLoading(true); setScriptError(""); setScriptLookup(null);
    try {
      const res=await fetch("/api/scripture",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({reference:scriptSearch.trim()})
      });
      const parsed=await res.json();
      if(parsed.error) setScriptError("Verse not found. Try \"John 3:16\".");
      else setScriptLookup({text:parsed.text,ref:parsed.reference});
    } catch{ setScriptError("Something went wrong. Please try again."); }
    setScriptLoading(false);
  };

  const totalCount=sectionOrder.filter(c=>settings[c].enabled).reduce((s,c)=>{
    if(DECL_CATEGORIES.includes(c))return s+items[c].length;
    if(c==="Goals")return s+goals.filter(g=>g.status!=="Done").length;
    if(c==="Quotes")return s+quotes.length;
    if(c==="Scriptures")return s+scripts.length;
    return s;
  },0);

  const cur=flatList[idx];
  const doneCount=goals.filter(g=>g.status==="Done").length;
  const progPct=goals.length?Math.round((doneCount/goals.length)*100):0;
  const goalCats=["All",...Array.from(new Set(goals.map(g=>g.category)))];
  const filtGoals=goalFilter==="All"?goals:goals.filter(g=>g.category===goalFilter);
  const iStyle=(extra={})=>({ background:t.input,border:`1px solid ${t.inputBorder}`,borderRadius:10,color:t.text,padding:"10px 12px",fontSize:14,outline:"none",fontFamily:"'Segoe UI',sans-serif",...extra });
  const cardStyle={ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"14px 16px",display:"flex",gap:12,alignItems:"flex-start" };
  const getDaysInMonth=(y,m)=>new Date(y,m+1,0).getDate();
  const getFirstDay=(y,m)=>new Date(y,m,1).getDay();
  const hasEntry=(y,m,d)=>!!gratitudes[`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`]?.length;
  const selectedKey=formatKey(calDate);
  const selectedEntries=gratitudes[selectedKey]||[];
  const gradBtn=(onClick,disabled,label,from,to,extra={})=>(<button onClick={onClick} disabled={disabled} style={{ padding:"12px",borderRadius:10,border:"none",background:!disabled?`linear-gradient(to right,${from},${to})`:t.input,color:!disabled?"#fff":t.sub,fontWeight:800,fontSize:14,cursor:!disabled?"pointer":"not-allowed",...extra }}>{label}</button>);

  const wrap=(children)=>(
    <div style={{ minHeight:"100vh",background:t.bg,padding:"24px 16px",fontFamily:"'Segoe UI',sans-serif",position:"relative" }}>
      {toast&&<div style={{ position:"fixed",bottom:32,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(to right,#F59E0B,#EF4444)",color:"#000",fontWeight:800,fontSize:13,padding:"12px 24px",borderRadius:30,zIndex:999,whiteSpace:"nowrap",boxShadow:"0 4px 20px rgba(0,0,0,0.4)" }}>{toast}</div>}
      <div style={{ maxWidth:540,margin:"0 auto" }}>{children}</div>
    </div>
  );

  const pageHeader=(back,title,from="#aaa",to="#fff",sub)=>(
    <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:28 }}>
      <button onClick={()=>setView(back)} style={{ background:t.surface,border:`1px solid ${t.border}`,color:t.text,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:14 }}>← Back</button>
      <div><h2 style={{ color:t.text,fontWeight:900,fontSize:22,margin:0 }}><GT from={from} to={to}>{title}</GT></h2>{sub&&<p style={{ color:t.sub,fontSize:12,margin:0 }}>{sub}</p>}</div>
    </div>
  );

  // HOME
  if(view===VIEWS.HOME) return (
    <div style={{ minHeight:"100vh",background:t.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem",fontFamily:"'Segoe UI',sans-serif" }}>
      <div style={{ maxWidth:480,width:"100%" }}>
        <div style={{ textAlign:"center",marginBottom:24 }}>
          <div style={{ fontSize:48,marginBottom:10 }}>📜</div>
          <h1 style={{ fontSize:42,fontWeight:900,color:t.text,margin:"0 0 4px",letterSpacing:-1 }}><GT>Manifesto</GT></h1>
          {userName&&<p style={{ color:t.sub,fontSize:15,margin:"0 0 2px" }}>Good morning, <span style={{ color:t.text,fontWeight:700 }}>{userName}</span> 👋</p>}
          <p style={{ color:t.sub,fontSize:12,margin:0,letterSpacing:2,textTransform:"uppercase" }}>Declare your future. Every morning.</p>
        </div>

        <div style={{ background:t.surface,border:`1px solid ${todayComplete?"#F59E0B":t.border}`,borderRadius:14,padding:"14px 18px",marginBottom:12,display:"flex",alignItems:"center",gap:14 }}>
          <div style={{ fontSize:36 }}>{currentStreak>=7?"🔥":currentStreak>=3?"⚡":"✦"}</div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex",alignItems:"baseline",gap:6 }}>
              <span style={{ color:t.text,fontWeight:900,fontSize:28 }}>{currentStreak}</span>
              <span style={{ color:t.sub,fontSize:13,fontWeight:700 }}>day streak</span>
            </div>
            <div style={{ display:"flex",gap:12,marginTop:4 }}>
              <span style={{ fontSize:11,color:todayStatus.routine?"#4ade80":t.sub,fontWeight:700 }}>{todayStatus.routine?"✓":"○"} Routine</span>
              <span style={{ fontSize:11,color:todayStatus.gratitude?"#4ade80":t.sub,fontWeight:700 }}>{todayStatus.gratitude?"✓":"○"} Gratitude</span>
            </div>
          </div>
          {todayComplete&&<div style={{ background:"linear-gradient(to right,#F59E0B,#EF4444)",borderRadius:20,padding:"4px 12px",fontSize:11,fontWeight:800,color:"#000" }}>Today ✓</div>}
        </div>

        <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"14px 16px",marginBottom:12 }}>
          <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>Choose your mode</p>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
            {[["👁","Read It","Silent visual mode","text"],["🔊","Hear It","Voice reads to you","audio"]].map(([ico,lbl,desc,mode])=>(
              <button key={mode} onClick={()=>startRoutine(mode)} disabled={!totalCount} style={{ padding:"16px 10px",borderRadius:12,border:`1px solid ${t.border}`,background:totalCount?t.input:t.surface,cursor:totalCount?"pointer":"not-allowed",opacity:totalCount?1:0.4 }}>
                <div style={{ fontSize:24,marginBottom:6 }}>{ico}</div>
                <div style={{ color:t.text,fontWeight:800,fontSize:14 }}>{lbl}</div>
                <div style={{ color:t.sub,fontSize:11,marginTop:3 }}>{desc}</div>
              </button>
            ))}
          </div>
        </div>

        <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 10px" }}>My Sections</p>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12 }}>
          {[
            {label:"Affirmations",    icon:"✦",color:"#a78bfa",dest:VIEWS.SETUP,cat:"Affirmations"},
            {label:"Power Statements",icon:"⚡",color:"#f87171",dest:VIEWS.SETUP,cat:"Power Statements"},
            {label:"Manifestations",  icon:"🌊",color:"#67e8f9",dest:VIEWS.SETUP,cat:"Manifestations"},
            {label:"Prayers",         icon:"🙏",color:"#fcd34d",dest:VIEWS.SETUP,cat:"Prayers"},
            {label:"Goals",           icon:"🎯",color:"#4ade80",dest:VIEWS.GOALS},
            {label:"Quotes",          icon:"💬",color:"#f472b6",dest:VIEWS.QUOTES},
            {label:"Scriptures",      icon:"📖",color:"#93c5fd",dest:VIEWS.SCRIPTURES},
            {label:"Gratitude",       icon:"🤍",color:"#E9A800",dest:VIEWS.GRATITUDE},
          ].map(({label,icon,color,dest,cat})=>(
            <button key={label} onClick={()=>{ if(cat)setEditCat(cat); setView(dest); }} style={{ padding:"12px 14px",borderRadius:14,border:`1px solid ${t.border}`,background:t.surface,display:"flex",alignItems:"center",gap:10,cursor:"pointer",textAlign:"left" }}>
              <span style={{ fontSize:18 }}>{icon}</span>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ color,fontWeight:700,fontSize:13 }}>{label}</div>
                <div style={{ color:t.sub,fontSize:11,marginTop:1 }}>{label==="Goals"?`${doneCount}/${goals.length} done`:label==="Quotes"?`${quotes.length} saved`:label==="Scriptures"?`${scripts.length} saved`:label==="Gratitude"?"Write today's":`${items[label]?.length||0} saved`}</div>
              </div>
              <span style={{ color:t.sub,fontSize:16 }}>›</span>
            </button>
          ))}
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8 }}>
          <button onClick={()=>setView(VIEWS.CALENDAR)} style={{ padding:"12px 6px",borderRadius:14,border:`1px solid ${t.border}`,background:t.surface,color:"#60a5fa",fontWeight:700,fontSize:13,cursor:"pointer" }}>📅 History</button>
          <button onClick={()=>setView(VIEWS.SETTINGS)} style={{ padding:"12px 6px",borderRadius:14,border:`1px solid ${t.border}`,background:t.surface,color:t.sub,fontWeight:700,fontSize:13,cursor:"pointer" }}>⚙️ Settings</button>
        </div>
      </div>
    </div>
  );

  // ROUTINE
  if(view===VIEWS.ROUTINE&&cur){
    const col=COLORS[cur.cat]; const prog=((idx+1)/flatList.length)*100;
    const isGoal=cur.cat==="Goals"; const isQuote=cur.cat==="Quotes"; const isScript=cur.cat==="Scriptures"; const isAudio=routineMode==="audio";
    return (
      <div style={{ minHeight:"100vh",background:t.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem",fontFamily:"'Segoe UI',sans-serif",userSelect:"none" }}>
        <div style={{ maxWidth:520,width:"100%",textAlign:"center" }}>
          <div style={{ height:4,background:t.surface,borderRadius:2,marginBottom:36,overflow:"hidden" }}>
            <div style={{ height:"100%",width:`${prog}%`,background:`linear-gradient(to right,${col.from},${col.to})`,transition:"width .3s ease",borderRadius:2 }}/>
          </div>
          <div style={{ display:"flex",justifyContent:"center",gap:8,marginBottom:20 }}>
            <div style={{ display:"inline-block",padding:"5px 16px",borderRadius:20,background:`linear-gradient(to right,${col.from},${col.to})`,color:"#fff",fontSize:11,fontWeight:800,letterSpacing:2,textTransform:"uppercase" }}>{cur.cat}</div>
            <div style={{ display:"inline-block",padding:"5px 14px",borderRadius:20,background:t.surface,border:`1px solid ${t.border}`,color:isAudio?"#F59E0B":t.sub,fontSize:11,fontWeight:700 }}>{isAudio?"🔊 Audio":"👁 Reading"}</div>
          </div>
          <div style={{ transition:"opacity .3s ease",opacity,marginBottom:32 }}>
            {isQuote&&<><div style={{ fontSize:48,color:col.from,lineHeight:1,marginBottom:16 }}>❝</div><p style={{ color:t.text,fontSize:"clamp(20px,4.5vw,30px)",fontWeight:700,lineHeight:1.5,margin:"0 0 16px",fontStyle:"italic" }}>{cur.text}</p>{cur.author&&<p style={{ color:t.sub,fontSize:15,fontWeight:700,margin:0 }}>— {cur.author}</p>}</>}
            {isScript&&<><div style={{ fontSize:40,marginBottom:16 }}>📖</div><p style={{ color:t.text,fontSize:"clamp(18px,4vw,28px)",fontWeight:700,lineHeight:1.6,margin:"0 0 14px",fontStyle:"italic" }}>"{cur.text}"</p>{cur.ref&&<span style={{ background:t.surface,color:col.from,borderRadius:20,padding:"6px 16px",fontSize:13,fontWeight:700,display:"inline-block" }}>{cur.ref}</span>}</>}
            {isGoal&&<><p style={{ color:t.text,fontSize:"clamp(22px,5vw,34px)",fontWeight:800,lineHeight:1.4,margin:"0 0 14px" }}>🎯 {cur.text}</p>{cur.status&&<div style={{ display:"inline-block",padding:"6px 16px",borderRadius:20,background:t.surface,border:`1px solid ${t.border}`,color:STATUS_COLORS[cur.status],fontSize:13,fontWeight:700 }}>{STATUS_ICONS[cur.status]} {cur.status}</div>}</>}
            {!isGoal&&!isQuote&&!isScript&&<p style={{ color:t.text,fontSize:"clamp(22px,5vw,34px)",fontWeight:800,lineHeight:1.4,margin:0 }}>"{cur.text}"</p>}
          </div>
          {isAudio&&audioPlaying&&(
            <div style={{ display:"flex",justifyContent:"center",gap:4,marginBottom:20 }}>
              {[0,1,2,3].map(i=><div key={i} style={{ width:4,borderRadius:2,background:`linear-gradient(to top,${col.from},${col.to})`,animation:`eq${i} .8s ease-in-out ${i*.15}s infinite alternate`,height:20 }}/>)}
              <style>{`@keyframes eq0{from{height:6px}to{height:22px}}@keyframes eq1{from{height:14px}to{height:8px}}@keyframes eq2{from{height:8px}to{height:20px}}@keyframes eq3{from{height:18px}to{height:6px}}`}</style>
            </div>
          )}
          <button onClick={next} style={{ padding:"14px 40px",borderRadius:14,border:"none",background:`linear-gradient(to right,${col.from},${col.to})`,color:"#fff",fontWeight:800,fontSize:16,cursor:"pointer",marginBottom:16 }}>
            {idx+1>=flatList.length?"Finish 🔥":isAudio&&audioPlaying?"Skip →":"Next →"}
          </button>
          <p style={{ color:t.sub,fontSize:12 }}>{idx+1} of {flatList.length}</p>
        </div>
      </div>
    );
  }

  // SETTINGS
  if(view===VIEWS.SETTINGS) return wrap(<>
    {pageHeader(VIEWS.HOME,"⚙️ Settings","#aaa","#fff","Customize your Manifesto")}
    <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>👤 Profile</p>
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:28 }}>
      {editingName?(
        <div>
          <p style={{ color:t.sub,fontSize:12,margin:"0 0 10px" }}>Edit your name</p>
          <input value={nameInput} onChange={e=>setNameInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&saveName()} autoFocus placeholder="Enter your name" style={iStyle({width:"100%",boxSizing:"border-box",fontSize:16,marginBottom:12})} />
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={saveName} disabled={!nameInput.trim()} style={{ flex:1,padding:"10px",borderRadius:10,border:"none",background:nameInput.trim()?"linear-gradient(to right,#F59E0B,#EF4444)":t.input,color:nameInput.trim()?"#000":t.sub,fontWeight:800,fontSize:14,cursor:nameInput.trim()?"pointer":"not-allowed" }}>Save</button>
            <button onClick={()=>setEditingName(false)} style={{ flex:1,padding:"10px",borderRadius:10,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:14,cursor:"pointer" }}>Cancel</button>
          </div>
        </div>
      ):(
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div><div style={{ color:t.text,fontWeight:800,fontSize:15 }}>{userName||"No name set"}</div><div style={{ color:t.sub,fontSize:12,marginTop:2 }}>Shown on your home screen</div></div>
          <button onClick={()=>{ setNameInput(userName); setEditingName(true); }} style={{ padding:"8px 16px",borderRadius:10,border:`1px solid ${t.border}`,background:t.input,color:t.sub,fontWeight:700,fontSize:13,cursor:"pointer" }}>✏️ Edit</button>
        </div>
      )}
    </div>

    <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>Theme</p>
    <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:28 }}>
      {Object.entries(THEMES).map(([key,th])=>(
        <button key={key} onClick={()=>setThemeKey(key)} style={{ padding:"14px 8px",borderRadius:14,border:`2px solid ${themeKey===key?"#F59E0B":th.border}`,background:th.bg,cursor:"pointer" }}>
          <div style={{ display:"flex",gap:4,justifyContent:"center",marginBottom:8 }}>{["#F59E0B","#EF4444","#7C3AED"].map(c=><div key={c} style={{ width:10,height:10,borderRadius:"50%",background:c }}/>)}</div>
          <div style={{ color:th.text,fontSize:12,fontWeight:700 }}>{th.name}</div>
          {themeKey===key&&<div style={{ color:"#F59E0B",fontSize:10,marginTop:4 }}>✓ Active</div>}
        </button>
      ))}
    </div>

    <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>🔔 Morning Reminder</p>
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:28 }}>
      {notifPermission==="denied"&&<div style={{ background:t.input,borderRadius:10,padding:"12px 14px",marginBottom:14 }}><p style={{ color:"#f87171",fontSize:13,fontWeight:700,margin:"0 0 4px" }}>⚠️ Notifications Blocked</p><p style={{ color:t.sub,fontSize:12,margin:0 }}>Enable in your browser settings.</p></div>}
      {notifPermission==="default"&&<button onClick={async()=>{ const p=await Notification.requestPermission(); setNotifPermission(p); if(p==="granted")showToast("Notifications enabled! 🔔"); }} style={{ width:"100%",padding:"12px",borderRadius:10,border:"none",background:"linear-gradient(to right,#F59E0B,#EF4444)",color:"#000",fontWeight:800,fontSize:14,cursor:"pointer",marginBottom:14 }}>🔔 Enable Notifications</button>}
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:reminderEnabled?14:0 }}>
        <div><div style={{ color:t.text,fontWeight:800,fontSize:15 }}>Daily Reminder</div><div style={{ color:t.sub,fontSize:12,marginTop:2 }}>{reminderEnabled?`Fires at ${reminderTime}`:"Off"}</div></div>
        <Toggle on={reminderEnabled} onChange={v=>{ if(notifPermission!=="granted"){showToast("Enable notifications first");return;} setReminderEnabled(v); }} t={t} />
      </div>
      {reminderEnabled&&<div>
        <p style={{ color:t.sub,fontSize:12,margin:"0 0 8px" }}>Reminder Time</p>
        <input type="time" value={reminderTime} onChange={e=>setReminderTime(e.target.value)} style={{ ...iStyle({width:"100%",boxSizing:"border-box",fontSize:16,padding:"12px 14px"}),color:t.text }} />
        <p style={{ color:t.sub,fontSize:11,margin:"8px 0 0" }}>⚠️ Keep this tab open for reminders to fire.</p>
      </div>}
    </div>

    <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>🔊 Audio Voice</p>
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:28 }}>
      <p style={{ color:t.sub,fontSize:12,margin:"0 0 12px" }}>Voice</p>
      <select value={selectedVoice} onChange={e=>setSelectedVoice(e.target.value)} style={{ width:"100%",background:t.input,border:`1px solid ${t.inputBorder}`,borderRadius:10,color:t.text,padding:"10px 12px",fontSize:14,outline:"none",fontFamily:"'Segoe UI',sans-serif",marginBottom:16,cursor:"pointer" }}>
        {availableVoices.length===0&&<option>Loading voices...</option>}
        {availableVoices.map(v=><option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
      </select>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8 }}>
        <p style={{ color:t.sub,fontSize:12,margin:0 }}>Speed</p>
        <span style={{ color:t.text,fontSize:12,fontWeight:700 }}>{speechRate<=0.7?"Slow":speechRate<=0.9?"Calm":speechRate<=1.1?"Normal":"Fast"}</span>
      </div>
      <input type="range" min="0.5" max="1.5" step="0.05" value={speechRate} onChange={e=>setSpeechRate(parseFloat(e.target.value))} style={{ width:"100%",accentColor:"#F59E0B",cursor:"pointer" }} />
      <div style={{ display:"flex",justifyContent:"space-between",marginTop:4,marginBottom:14 }}><span style={{ color:t.sub,fontSize:11 }}>Slower</span><span style={{ color:t.sub,fontSize:11 }}>Faster</span></div>
      <button onClick={()=>{ const utt=new SpeechSynthesisUtterance("This is how your Manifesto will sound."); utt.rate=speechRate; const v=window.speechSynthesis?.getVoices().find(v=>v.name===selectedVoice); if(v)utt.voice=v; window.speechSynthesis?.cancel(); window.speechSynthesis?.speak(utt); }} style={{ width:"100%",padding:"10px",borderRadius:10,border:`1px solid ${t.border}`,background:t.input,color:t.text,fontWeight:700,fontSize:13,cursor:"pointer" }}>▶ Preview Voice</button>
    </div>

    <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 10px" }}>Routine Order</p>
    <div style={{ display:"flex",flexDirection:"column",gap:8,marginBottom:28 }}>
      {sectionOrder.map((c,i)=>{
        const col=COLORS[c]; const s=settings[c];
        return (
          <div key={c} style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:16,padding:"14px 16px" }}>
            <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:s.enabled?12:0 }}>
              <div style={{ width:26,height:26,borderRadius:"50%",background:`linear-gradient(to bottom right,${col.from},${col.to})`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}><span style={{ color:"#fff",fontSize:12,fontWeight:900 }}>{i+1}</span></div>
              <span style={{ fontSize:16,flexShrink:0 }}>{ICONS[c]}</span>
              <span style={{ color:s.enabled?t.text:t.sub,fontWeight:800,fontSize:15,flex:1 }}>{c}</span>
              <div style={{ display:"flex",flexDirection:"column",gap:2,flexShrink:0 }}>
                <button onClick={()=>moveSection(i,i-1)} disabled={i===0} style={{ width:32,height:32,borderRadius:8,border:`1px solid ${i===0?t.surface:t.border}`,background:i===0?"transparent":t.input,color:i===0?t.sub:t.text,cursor:i===0?"default":"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center" }}>▲</button>
                <button onClick={()=>moveSection(i,i+1)} disabled={i===sectionOrder.length-1} style={{ width:32,height:32,borderRadius:8,border:`1px solid ${i===sectionOrder.length-1?t.surface:t.border}`,background:i===sectionOrder.length-1?"transparent":t.input,color:i===sectionOrder.length-1?t.sub:t.text,cursor:i===sectionOrder.length-1?"default":"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center" }}>▼</button>
              </div>
              <Toggle on={s.enabled} onChange={v=>updateSetting(c,"enabled",v)} t={t} />
            </div>
            {s.enabled&&<div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",paddingLeft:36 }}>
              <span style={{ color:t.sub,fontSize:12 }}>{s.mode==="repeat"?"Same entries every day":"Fresh entries each day"}</span>
              <PillToggle value={s.mode} onChange={v=>updateSetting(c,"mode",v)} t={t} />
            </div>}
          </div>
        );
      })}
    </div>

    <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>⚠️ Danger Zone</p>
    <div style={{ background:t.surface,border:"1px solid #3d1f1f",borderRadius:14,padding:"16px 18px",marginBottom:28 }}>
      {showResetConfirm?(
        <div>
          <p style={{ color:"#f87171",fontWeight:800,fontSize:15,margin:"0 0 6px" }}>Are you sure?</p>
          <p style={{ color:t.sub,fontSize:13,margin:"0 0 16px",lineHeight:1.5 }}>This will permanently delete all your data. This cannot be undone.</p>
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={resetAllData} style={{ flex:1,padding:"12px",borderRadius:10,border:"none",background:"#DC2626",color:"#fff",fontWeight:800,fontSize:14,cursor:"pointer" }}>Yes, Reset Everything</button>
            <button onClick={()=>setShowResetConfirm(false)} style={{ flex:1,padding:"12px",borderRadius:10,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:14,cursor:"pointer" }}>Cancel</button>
          </div>
        </div>
      ):(
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div><div style={{ color:"#f87171",fontWeight:800,fontSize:15 }}>Reset All Data</div><div style={{ color:t.sub,fontSize:12,marginTop:2 }}>Wipe everything and start fresh</div></div>
          <button onClick={()=>setShowResetConfirm(true)} style={{ padding:"8px 16px",borderRadius:10,border:"1px solid #DC2626",background:"transparent",color:"#f87171",fontWeight:700,fontSize:13,cursor:"pointer" }}>Reset</button>
        </div>
      )}
    </div>
  </>);

  // SETUP
  if(view===VIEWS.SETUP){
    const col=COLORS[editCat]; const singular=editCat.toLowerCase().replace(/s$/,"");
    return wrap(<>
      {pageHeader(VIEWS.HOME,editCat,col.from,col.to,`${items[editCat].length} saved`)}
      <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:20 }}>
        <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>Add {singular}</p>
        <textarea value={newText} onChange={e=>setNewText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),addItem())} placeholder={`Write your ${singular} here...`} rows={3} style={iStyle({width:"100%",resize:"none",boxSizing:"border-box",marginBottom:12})} />
        {gradBtn(addItem,!newText.trim(),`+ Add ${singular}`,col.from,col.to,{width:"100%"})}
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {items[editCat].length===0&&<p style={{ color:t.sub,textAlign:"center",padding:"32px 0" }}>No {editCat.toLowerCase()} yet.</p>}
        {items[editCat].map((text,i)=>{
          const isEditing=editingItem?.cat===editCat&&editingItem?.idx===i;
          return (
            <div key={i} style={cardStyle}>
              <div style={{ fontSize:18,color:col.from,flexShrink:0,marginTop:2 }}>{ICONS[editCat]}</div>
              <div style={{ flex:1,minWidth:0 }}>
                {isEditing?(
                  <div style={{ display:"flex",gap:8 }}>
                    <textarea value={editingItem.text} onChange={e=>setEditingItem(p=>({...p,text:e.target.value}))} rows={2} autoFocus style={iStyle({flex:1,resize:"none",fontSize:14,padding:"8px 10px"})} />
                    <div style={{ display:"flex",flexDirection:"column",gap:4 }}>
                      <button onClick={saveEditItem} style={{ padding:"6px 12px",borderRadius:8,border:"none",background:`linear-gradient(to right,${col.from},${col.to})`,color:"#fff",fontWeight:800,fontSize:12,cursor:"pointer" }}>Save</button>
                      <button onClick={()=>setEditingItem(null)} style={{ padding:"6px 12px",borderRadius:8,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:12,cursor:"pointer" }}>Cancel</button>
                    </div>
                  </div>
                ):(
                  <div>
                    <p style={{ color:t.text,margin:"0 0 4px",fontSize:15,lineHeight:1.6 }}>{text}</p>
                    <button onClick={()=>startEditItem(editCat,i,text)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:11,fontWeight:700,padding:0 }}>✏️ Edit</button>
                  </div>
                )}
              </div>
              {!isEditing&&<button onClick={()=>removeItem(editCat,i)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:16,flexShrink:0 }}>✕</button>}
            </div>
          );
        })}
      </div>
    </>);
  }

  // QUOTES
  if(view===VIEWS.QUOTES) return wrap(<>
    {pageHeader(VIEWS.HOME,"My Quotes",COLORS.Quotes.from,COLORS.Quotes.to,`${quotes.length} saved`)}
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:20 }}>
      <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>Add Quote</p>
      <textarea value={newQuote.text} onChange={e=>setNewQuote(p=>({...p,text:e.target.value}))} placeholder="Enter your favorite quote..." rows={3} style={iStyle({width:"100%",resize:"none",boxSizing:"border-box",marginBottom:10})} />
      <div style={{ display:"flex",gap:8 }}>
        <input value={newQuote.author} onChange={e=>setNewQuote(p=>({...p,author:e.target.value}))} placeholder="— Author (optional)" style={iStyle({flex:1})} />
        {gradBtn(addQuote,!newQuote.text.trim(),"Add",COLORS.Quotes.from,COLORS.Quotes.to,{padding:"10px 20px"})}
      </div>
    </div>
    <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
      {quotes.length===0&&<p style={{ color:t.sub,textAlign:"center",padding:"32px 0" }}>No quotes yet.</p>}
      {quotes.map(q=>{
        const isEditing=editingQuoteId===q.id;
        return (
          <div key={q.id} style={cardStyle}>
            <div style={{ fontSize:20,color:COLORS.Quotes.from,flexShrink:0 }}>❝</div>
            <div style={{ flex:1,minWidth:0 }}>
              {isEditing?(
                <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                  <textarea value={editingQuote.text} onChange={e=>setEditingQuote(p=>({...p,text:e.target.value}))} rows={3} autoFocus style={iStyle({width:"100%",resize:"none",boxSizing:"border-box",fontSize:14})} />
                  <input value={editingQuote.author} onChange={e=>setEditingQuote(p=>({...p,author:e.target.value}))} placeholder="— Author" style={iStyle({width:"100%",boxSizing:"border-box",fontSize:13})} />
                  <div style={{ display:"flex",gap:8 }}>
                    <button onClick={()=>saveEditQuote(q.id)} style={{ flex:1,padding:"8px",borderRadius:8,border:"none",background:`linear-gradient(to right,${COLORS.Quotes.from},${COLORS.Quotes.to})`,color:"#fff",fontWeight:800,fontSize:13,cursor:"pointer" }}>Save</button>
                    <button onClick={()=>setEditingQuoteId(null)} style={{ flex:1,padding:"8px",borderRadius:8,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:13,cursor:"pointer" }}>Cancel</button>
                  </div>
                </div>
              ):(
                <div>
                  <p style={{ color:t.text,margin:"0 0 4px",fontSize:15,lineHeight:1.6 }}>{q.text}</p>
                  {q.author&&<p style={{ color:t.sub,fontSize:12,fontWeight:700,margin:"0 0 4px" }}>— {q.author}</p>}
                  <button onClick={()=>startEditQuote(q)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:11,fontWeight:700,padding:0 }}>✏️ Edit</button>
                </div>
              )}
            </div>
            {!isEditing&&<button onClick={()=>removeQuote(q.id)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:16,flexShrink:0 }}>✕</button>}
          </div>
        );
      })}
    </div>
  </>);

  // SCRIPTURES
  if(view===VIEWS.SCRIPTURES) return wrap(<>
    {pageHeader(VIEWS.HOME,"My Scriptures",COLORS.Scriptures.from,COLORS.Scriptures.to,`${scripts.length} saved · KJV`)}
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:12 }}>
      <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>🔍 Look Up a Verse (KJV)</p>
      <div style={{ display:"flex",gap:8,marginBottom:scriptLookup||scriptError?12:0 }}>
        <input value={scriptSearch} onChange={e=>setScriptSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&lookupScripture()} placeholder='e.g. John 3:16 or Psalm 23' style={iStyle({flex:1})} />
        {gradBtn(lookupScripture,scriptLoading||!scriptSearch.trim(),scriptLoading?"...":"Search",COLORS.Scriptures.from,COLORS.Scriptures.to,{padding:"10px 16px",whiteSpace:"nowrap"})}
      </div>
      {scriptError&&<p style={{ color:"#f87171",fontSize:13,margin:0 }}>{scriptError}</p>}
      {scriptLookup&&(
        <div style={{ background:t.input,borderRadius:12,padding:"14px 16px",border:`1px solid ${COLORS.Scriptures.from}44` }}>
          <p style={{ color:t.text,fontSize:14,lineHeight:1.7,margin:"0 0 10px",fontStyle:"italic" }}>"{scriptLookup.text}"</p>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <span style={{ background:t.surface,color:COLORS.Scriptures.from,borderRadius:20,padding:"4px 12px",fontSize:12,fontWeight:700 }}>{scriptLookup.ref}</span>
            <button onClick={()=>{ addScript(scriptLookup.text,scriptLookup.ref); setScriptLookup(null); setScriptSearch(""); }} style={{ padding:"8px 18px",borderRadius:10,border:"none",background:`linear-gradient(to right,${COLORS.Scriptures.from},${COLORS.Scriptures.to})`,color:"#fff",fontWeight:800,fontSize:13,cursor:"pointer" }}>+ Add</button>
          </div>
        </div>
      )}
    </div>
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:20 }}>
      <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>✏️ Add Manually</p>
      <textarea value={newScript.text} onChange={e=>setNewScript(p=>({...p,text:e.target.value}))} placeholder="Enter the scripture text..." rows={3} style={iStyle({width:"100%",resize:"none",boxSizing:"border-box",marginBottom:10})} />
      <div style={{ display:"flex",gap:8 }}>
        <input value={newScript.ref} onChange={e=>setNewScript(p=>({...p,ref:e.target.value}))} placeholder="Reference (e.g. John 3:16)" style={iStyle({flex:1})} />
        {gradBtn(()=>addScript(),!newScript.text.trim(),"Add",COLORS.Scriptures.from,COLORS.Scriptures.to,{padding:"10px 20px"})}
      </div>
    </div>
    <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
      {scripts.length===0&&<p style={{ color:t.sub,textAlign:"center",padding:"32px 0" }}>No scriptures yet.</p>}
      {scripts.map(sc=>{
        const isEditing=editingScriptId===sc.id;
        return (
          <div key={sc.id} style={cardStyle}>
            <div style={{ fontSize:20,color:COLORS.Scriptures.from,flexShrink:0 }}>📖</div>
            <div style={{ flex:1,minWidth:0 }}>
              {isEditing?(
                <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                  <textarea value={editingScript.text} onChange={e=>setEditingScript(p=>({...p,text:e.target.value}))} rows={3} autoFocus style={iStyle({width:"100%",resize:"none",boxSizing:"border-box",fontSize:14})} />
                  <input value={editingScript.ref} onChange={e=>setEditingScript(p=>({...p,ref:e.target.value}))} placeholder="Reference" style={iStyle({width:"100%",boxSizing:"border-box",fontSize:13})} />
                  <div style={{ display:"flex",gap:8 }}>
                    <button onClick={()=>saveEditScript(sc.id)} style={{ flex:1,padding:"8px",borderRadius:8,border:"none",background:`linear-gradient(to right,${COLORS.Scriptures.from},${COLORS.Scriptures.to})`,color:"#fff",fontWeight:800,fontSize:13,cursor:"pointer" }}>Save</button>
                    <button onClick={()=>setEditingScriptId(null)} style={{ flex:1,padding:"8px",borderRadius:8,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:13,cursor:"pointer" }}>Cancel</button>
                  </div>
                </div>
              ):(
                <div>
                  <p style={{ color:t.text,margin:"0 0 6px",fontSize:15,lineHeight:1.6 }}>{sc.text}</p>
                  {sc.ref&&<span style={{ background:t.badge,color:COLORS.Scriptures.from,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700,display:"inline-block",marginBottom:4 }}>{sc.ref}</span>}
                  <div><button onClick={()=>startEditScript(sc)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:11,fontWeight:700,padding:0 }}>✏️ Edit</button></div>
                </div>
              )}
            </div>
            {!isEditing&&<button onClick={()=>removeScript(sc.id)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:16,flexShrink:0 }}>✕</button>}
          </div>
        );
      })}
    </div>
  </>);

  // GOALS
  if(view===VIEWS.GOALS) return wrap(<>
    {pageHeader(VIEWS.HOME,"My Goals",COLORS.Goals.from,COLORS.Goals.to,"Tap status icon to cycle forward")}
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 20px",marginBottom:20 }}>
      <div style={{ display:"flex",justifyContent:"space-between",marginBottom:10 }}><span style={{ color:t.text,fontWeight:800 }}>{doneCount} of {goals.length} complete</span><span style={{ color:"#4ade80",fontWeight:800 }}>{progPct}%</span></div>
      <div style={{ height:8,background:t.input,borderRadius:4,overflow:"hidden" }}><div style={{ height:"100%",width:`${progPct}%`,background:"linear-gradient(to right,#16A34A,#4ade80)",borderRadius:4,transition:"width .4s ease" }}/></div>
    </div>
    <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 18px",marginBottom:20 }}>
      <p style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",margin:"0 0 12px" }}>Add New Goal</p>
      <textarea value={newGoal.text} onChange={e=>setNewGoal(p=>({...p,text:e.target.value}))} placeholder="What do you want to achieve?" rows={2} style={iStyle({width:"100%",resize:"none",boxSizing:"border-box",marginBottom:10})} />
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10 }}>
        <input value={newGoal.category} onChange={e=>setNewGoal(p=>({...p,category:e.target.value}))} placeholder="Category" style={iStyle()} />
        <input type="date" value={newGoal.dueDate} onChange={e=>setNewGoal(p=>({...p,dueDate:e.target.value}))} style={iStyle({color:newGoal.dueDate?t.text:t.sub})} />
      </div>
      {gradBtn(addGoal,!newGoal.text.trim(),"+ Add Goal",COLORS.Goals.from,COLORS.Goals.to,{width:"100%"})}
    </div>
    <div style={{ display:"flex",gap:8,marginBottom:16,overflowX:"auto",paddingBottom:4 }}>
      {goalCats.map(cat=><button key={cat} onClick={()=>setGoalFilter(cat)} style={{ whiteSpace:"nowrap",padding:"7px 14px",borderRadius:20,border:"none",background:goalFilter===cat?"linear-gradient(to right,#16A34A,#4ade80)":t.input,color:goalFilter===cat?"#000":t.sub,fontWeight:700,fontSize:12,cursor:"pointer" }}>{cat}</button>)}
    </div>
    <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
      {filtGoals.length===0&&<p style={{ color:t.sub,textAlign:"center",padding:"32px 0" }}>No goals here yet.</p>}
      {filtGoals.map(g=>(
        <div key={g.id} style={cardStyle}>
          <button onClick={()=>cycleStatus(g.id)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:20,color:STATUS_COLORS[g.status],padding:0,flexShrink:0,marginTop:2 }}>{STATUS_ICONS[g.status]}</button>
          <div style={{ flex:1,minWidth:0 }}>
            {editingGoalId===g.id?(
              <div style={{ display:"flex",gap:8,marginBottom:6 }}>
                <textarea value={editingGoalText} onChange={e=>setEditingGoalText(e.target.value)} rows={2} autoFocus style={iStyle({flex:1,resize:"none",fontSize:14,padding:"8px 10px"})} />
                <div style={{ display:"flex",flexDirection:"column",gap:4 }}>
                  <button onClick={()=>saveEditGoal(g.id)} style={{ padding:"6px 12px",borderRadius:8,border:"none",background:`linear-gradient(to right,${COLORS.Goals.from},${COLORS.Goals.to})`,color:"#fff",fontWeight:800,fontSize:12,cursor:"pointer" }}>Save</button>
                  <button onClick={()=>setEditingGoalId(null)} style={{ padding:"6px 12px",borderRadius:8,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:12,cursor:"pointer" }}>Cancel</button>
                </div>
              </div>
            ):(
              <div>
                <p style={{ color:g.status==="Done"?t.sub:t.text,margin:"0 0 6px",fontSize:15,lineHeight:1.5,textDecoration:g.status==="Done"?"line-through":"none" }}>{g.text}</p>
                <div style={{ display:"flex",gap:8,flexWrap:"wrap",alignItems:"center" }}>
                  <span style={{ background:t.input,color:t.sub,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700 }}>{g.category}</span>
                  <span style={{ color:STATUS_COLORS[g.status],fontSize:11,fontWeight:700 }}>{g.status}</span>
                  {g.dueDate&&<span style={{ color:t.sub,fontSize:11 }}>Due {new Date(g.dueDate+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span>}
                  <button onClick={()=>startEditGoal(g)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:11,fontWeight:700,padding:0 }}>✏️ Edit</button>
                </div>
              </div>
            )}
          </div>
          <button onClick={()=>removeGoal(g.id)} style={{ background:"none",border:"none",color:t.sub,cursor:"pointer",fontSize:16,flexShrink:0 }}>✕</button>
        </div>
      ))}
    </div>
  </>);

  // CALENDAR
  if(view===VIEWS.CALENDAR){
    const{year,month}=calView; const dim=getDaysInMonth(year,month); const fd=getFirstDay(year,month);
    const cells=Array(fd).fill(null).concat(Array.from({length:dim},(_,i)=>i+1));
    return wrap(<>
      {pageHeader(VIEWS.HOME,"Gratitude History","#60a5fa","#818cf8","Select a date to view entries")}
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
        <button onClick={()=>setCalView(v=>{const d=new Date(v.year,v.month-1);return{year:d.getFullYear(),month:d.getMonth()};})} style={{ background:t.surface,border:`1px solid ${t.border}`,color:t.text,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:16 }}>‹</button>
        <span style={{ color:t.text,fontWeight:800,fontSize:17 }}>{MONTHS[month]} {year}</span>
        <button onClick={()=>setCalView(v=>{const d=new Date(v.year,v.month+1);return{year:d.getFullYear(),month:d.getMonth()};})} style={{ background:t.surface,border:`1px solid ${t.border}`,color:t.text,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:16 }}>›</button>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:6 }}>{WDAYS.map(d=><div key={d} style={{ color:t.sub,fontSize:11,fontWeight:700,textAlign:"center",padding:"4px 0" }}>{d}</div>)}</div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:24 }}>
        {cells.map((d,i)=>{
          if(!d)return<div key={i}/>;
          const dk=`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
          const isSel=dk===selectedKey; const has=hasEntry(year,month,d); const isToday=dk===todayKey();
          return <div key={i} onClick={()=>setCalDate(new Date(year,month,d))} style={{ aspectRatio:"1",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",borderRadius:10,cursor:"pointer",background:isSel?"linear-gradient(to bottom right,#F59E0B,#EF4444)":isToday?t.surface:t.bg,border:isToday&&!isSel?`1px solid ${t.border}`:"1px solid transparent" }}>
            <span style={{ color:isSel?"#000":t.text,fontWeight:isSel?900:500,fontSize:14 }}>{d}</span>
            {has&&<div style={{ width:5,height:5,borderRadius:"50%",background:isSel?"#000":"#F59E0B",marginTop:2 }}/>}
          </div>;
        })}
      </div>
      <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:16,padding:"20px" }}>
        <div style={{ color:t.text,fontWeight:800,fontSize:16,marginBottom:4 }}>{calDate.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</div>
        {selectedEntries.length===0?<p style={{ color:t.sub,margin:"16px 0 0",fontSize:14 }}>No gratitude entries for this day.</p>
          :selectedEntries.map((e,i)=><div key={i} style={{ marginTop:12,paddingTop:12,borderTop:i===0?`1px solid ${t.border}`:"none" }}><p style={{ color:t.text,margin:0,fontSize:15,lineHeight:1.6 }}>🙏 "{e}"</p></div>)}
      </div>
    </>);
  }

  // GRATITUDE
  if(view===VIEWS.GRATITUDE){
    const todayEnt=gratitudes[todayKey()]||[];
    return wrap(<>
      {pageHeader(VIEWS.HOME,"Gratitude Journal",COLORS.Gratitude.from,COLORS.Gratitude.to,"What are you thankful for today?")}
      <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:16,padding:20,marginBottom:24 }}>
        <div style={{ fontSize:28,marginBottom:12 }}>🙏</div>
        <textarea value={gratText} onChange={e=>setGratText(e.target.value)} placeholder="I am grateful for..." rows={4} style={{ width:"100%",background:"transparent",border:"none",color:t.text,fontSize:16,lineHeight:1.7,resize:"none",outline:"none",boxSizing:"border-box",fontFamily:"'Segoe UI',sans-serif" }} />
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:12,borderTop:`1px solid ${t.border}`,paddingTop:12 }}>
          <span style={{ color:t.sub,fontSize:12 }}>{new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}</span>
          {gradBtn(addGratitude,!gratText.trim(),"Save ✨",COLORS.Gratitude.from,COLORS.Gratitude.to,{padding:"10px 22px"})}
        </div>
      </div>
      {todayEnt.length>0&&<><h3 style={{ color:t.sub,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",marginBottom:12 }}>Today's Entries</h3>
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {todayEnt.map((g,i)=>(
            <div key={i} style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"14px 18px" }}>
              <p style={{ color:t.text,margin:"0 0 10px",fontSize:15,lineHeight:1.6 }}>"{g}"</p>
              <button onClick={()=>copyGratitude(g)} style={{ background:"none",border:`1px solid ${t.border}`,borderRadius:8,color:t.sub,fontSize:12,fontWeight:700,padding:"6px 14px",cursor:"pointer" }}>📋 Copy to Share</button>
            </div>
          ))}
        </div></>}
      {!todayEnt.length&&<div style={{ textAlign:"center",padding:"32px 0",color:t.sub }}><div style={{ fontSize:36,marginBottom:8 }}>✨</div><p style={{ margin:0,fontSize:14 }}>Your entries will appear here</p></div>}
    </>);
  }

  // DONE
  return (
    <div style={{ minHeight:"100vh",background:t.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem",fontFamily:"'Segoe UI',sans-serif" }}>
      <div style={{ maxWidth:480,width:"100%",textAlign:"center" }}>
        <div style={{ fontSize:64,marginBottom:16 }}>🔥</div>
        <h2 style={{ fontSize:36,fontWeight:900,color:t.text,marginBottom:4 }}><GT>You're Unstoppable.</GT></h2>
        <p style={{ color:t.sub,fontSize:13,letterSpacing:2,textTransform:"uppercase",marginBottom:16 }}>Manifesto complete</p>
        <div style={{ background:t.surface,border:`1px solid ${t.border}`,borderRadius:14,padding:"16px 20px",marginBottom:28,display:"flex",alignItems:"center",gap:14 }}>
          <div style={{ fontSize:40 }}>{currentStreak>=7?"🔥":currentStreak>=3?"⚡":"✦"}</div>
          <div style={{ flex:1,textAlign:"left" }}>
            <div style={{ display:"flex",alignItems:"baseline",gap:6 }}>
              <span style={{ color:t.text,fontWeight:900,fontSize:32 }}>{currentStreak}</span>
              <span style={{ color:t.sub,fontSize:14,fontWeight:700 }}>day streak</span>
            </div>
            <p style={{ color:t.sub,fontSize:12,margin:"4px 0 0" }}>{todayComplete?"Both routine & gratitude done! 🙌":!todayStatus.gratitude?"Write your gratitude to complete today":"Keep showing up!"}</p>
          </div>
        </div>
        <button onClick={()=>setView(VIEWS.GRATITUDE)} style={{ width:"100%",padding:"16px",borderRadius:14,border:"none",background:"linear-gradient(to right,#D97706,#F59E0B)",color:"#000",fontWeight:900,fontSize:16,cursor:"pointer",marginBottom:10 }}>🙏 Write Today's Gratitude</button>
        <button onClick={()=>setView(VIEWS.HOME)} style={{ width:"100%",padding:"14px",borderRadius:14,border:`1px solid ${t.border}`,background:"transparent",color:t.sub,fontWeight:700,fontSize:15,cursor:"pointer" }}>← Back to Home</button>
      </div>
    </div>
  );
}