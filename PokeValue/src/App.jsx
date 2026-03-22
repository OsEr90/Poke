import { useState, useEffect, useRef } from "react";

// ─── FONTS (non-blocking) ──────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&display=swap";
document.head.appendChild(fontLink);

// ─── DATA ─────────────────────────────────────────────────────
const INITIAL_CARDS = [
  { id:1,  name:"Charizard VMAX",      set:"Champion's Path",  rarity:"Secret Rare",  value:4200,  foil:true,  grade:"PSA 10", emoji:"🔥", c1:"#7B1E00", c2:"#FF6B35", change:+8.4  },
  { id:2,  name:"Pikachu Illustrator", set:"CoroCoro",          rarity:"Promo",         value:18500, foil:true,  grade:"PSA 9",  emoji:"⚡", c1:"#4A3800", c2:"#FFD700", change:+2.1  },
  { id:3,  name:"Mewtwo GX",           set:"Shining Legends",   rarity:"Ultra Rare",    value:890,   foil:true,  grade:"PSA 10", emoji:"🔮", c1:"#2D005A", c2:"#9B59B6", change:-3.7  },
  { id:4,  name:"Blastoise",           set:"Base Set",          rarity:"Holo Rare",     value:3100,  foil:true,  grade:"PSA 8",  emoji:"💧", c1:"#002255", c2:"#3498DB", change:+0.9  },
  { id:5,  name:"Venusaur EX",         set:"XY Base",           rarity:"Rare Holo EX",  value:560,   foil:false, grade:"Raw",    emoji:"🌿", c1:"#003300", c2:"#27AE60", change:-1.2  },
  { id:6,  name:"Lugia",               set:"Neo Genesis",       rarity:"Holo Rare",     value:2200,  foil:true,  grade:"PSA 9",  emoji:"🌊", c1:"#001A33", c2:"#1ABC9C", change:+5.6  },
];

const MARKET_DATA = [
  { id:101, name:"Eevee VMAX",     set:"Evolving Skies",   rarity:"Secret Rare",  value:780,  foil:true,  grade:"PSA 10", emoji:"🌟", c1:"#3D2200", c2:"#C8860A", change:+4.2  },
  { id:102, name:"Gengar V",       set:"Fusion Strike",    rarity:"Ultra Rare",   value:320,  foil:true,  grade:"Raw",    emoji:"👻", c1:"#1A0033", c2:"#6C3483", change:-0.8  },
  { id:103, name:"Rayquaza",       set:"Dragon Frontiers", rarity:"Gold Star",    value:5600, foil:true,  grade:"PSA 8",  emoji:"🐉", c1:"#1A3300", c2:"#76B041", change:+11.3 },
  { id:104, name:"Umbreon VMAX",   set:"Evolving Skies",   rarity:"Alternate Art",value:2800, foil:true,  grade:"PSA 10", emoji:"🌙", c1:"#0D0D1A", c2:"#F1C40F", change:+6.7  },
  { id:105, name:"Arceus V",       set:"Brilliant Stars",  rarity:"Ultra Rare",   value:410,  foil:true,  grade:"Raw",    emoji:"✨", c1:"#1A1200", c2:"#E8C84A", change:-2.4  },
  { id:106, name:"Mew VMAX",       set:"Fusion Strike",    rarity:"Secret Rare",  value:1200, foil:true,  grade:"PSA 10", emoji:"🩷", c1:"#3A001A", c2:"#FF69B4", change:+3.5  },
  { id:107, name:"Gyarados EX",    set:"Flashfire",        rarity:"Rare Holo EX", value:490,  foil:true,  grade:"Raw",    emoji:"🌀", c1:"#001833", c2:"#0066CC", change:-2.1  },
  { id:108, name:"Dragonite V",    set:"Evolving Skies",   rarity:"Ultra Rare",   value:260,  foil:false, grade:"Raw",    emoji:"🐲", c1:"#2A1800", c2:"#E8890A", change:+1.8  },
  { id:109, name:"Sylveon VMAX",   set:"Evolving Skies",   rarity:"Alternate Art",value:3400, foil:true,  grade:"PSA 9",  emoji:"🎀", c1:"#3A0020", c2:"#FF8FAB", change:+9.2  },
  { id:110, name:"Dialga VSTAR",   set:"Astral Radiance",  rarity:"Secret Rare",  value:680,  foil:true,  grade:"Raw",    emoji:"🕰️", c1:"#0A1A33", c2:"#4A90D9", change:-1.5  },
];

const RC = {
  "Secret Rare":"#FFD700","Promo":"#FF69B4","Ultra Rare":"#9B59B6",
  "Holo Rare":"#3498DB","Rare Holo EX":"#E74C3C","Alternate Art":"#FF6B35",
  "Gold Star":"#F39C12","Raw":"#95A5A6",
};

const fv = (v) => v >= 1000 ? `₺${(v/1000).toFixed(1)}B` : `₺${v}`;

function genHistory(base, chg) {
  const pts=[]; let v=base*(1-chg/100);
  for(let i=0;i<20;i++){v+=(Math.random()-0.47)*base*0.02;pts.push(Math.max(v,1));}
  pts.push(base); return pts;
}

// ─── STORAGE HELPERS ─────────────────────────────────────────
const LS = {
  get(k,fb){ try{ const d=localStorage.getItem(k); return d?JSON.parse(d):fb; }catch{ return fb; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} },
  del(k){ try{ localStorage.removeItem(k); }catch{} },
};

// ─── POKEBALL SVG ─────────────────────────────────────────────
function Pokeball({ size=80, glow=false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ display:"block", filter: glow?"drop-shadow(0 0 18px rgba(220,38,38,0.7))":"none" }}>
      <defs>
        <linearGradient id="pt" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#CC2200"/><stop offset="100%" stopColor="#880000"/>
        </linearGradient>
        <linearGradient id="pb" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#dddddd"/><stop offset="100%" stopColor="#aaaaaa"/>
        </linearGradient>
        <radialGradient id="ps" cx="35%" cy="30%" r="45%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.4)"/>
          <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
        </radialGradient>
      </defs>
      <path d="M5,50 A45,45 0 0,1 95,50 Z" fill="url(#pt)"/>
      <path d="M5,50 A45,45 0 0,0 95,50 Z" fill="url(#pb)"/>
      <rect x="5" y="45" width="90" height="10" fill="#111"/>
      <circle cx="50" cy="50" r="13" fill="#222" stroke="#111" strokeWidth="3"/>
      <circle cx="50" cy="50" r="8" fill="#f0f0f0" stroke="#555" strokeWidth="1.5"/>
      <circle cx="44" cy="45" r="3" fill="rgba(255,255,255,0.6)"/>
      <ellipse cx="50" cy="50" rx="45" ry="45" fill="url(#ps)"/>
      <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5"/>
    </svg>
  );
}

// ─── SPLASH SCREEN ────────────────────────────────────────────
function SplashScreen() {
  return (
    <div style={{
      position:"fixed", inset:0, zIndex:9999,
      background:"#080810",
      display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center", gap:20,
    }}>
      <style>{`
        @keyframes pb-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes pb-pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
      `}</style>
      <div style={{animation:"pb-float 1.4s ease-in-out infinite"}}>
        <Pokeball size={90} glow />
      </div>
      <div style={{fontFamily:"'Bebas Neue',cursive,Arial,sans-serif",fontSize:28,letterSpacing:4,color:"#fff",animation:"pb-pulse 1.4s ease-in-out infinite"}}>
        POKÉ<span style={{color:"#DC2626"}}>VALUE</span>
      </div>
    </div>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode,    setMode]    = useState("login");
  const [email,   setEmail]   = useState("");
  const [pw,      setPw]      = useState("");
  const [uname,   setUname]   = useState("");
  const [err,     setErr]     = useState("");
  const [loading, setLoading] = useState(false);

  const doLogin = (demoMode=false) => {
    if (demoMode) { onLogin({ uid:"demo_uid", username:"Trainer", email:"demo@pokevalue.app" }); return; }
    setErr(""); setLoading(true);
    setTimeout(() => {
      if (!email.trim() || !pw.trim()) { setErr("E-posta ve şifre boş bırakılamaz."); setLoading(false); return; }
      if (mode === "signup" && pw.length < 4) { setErr("Şifre en az 4 karakter olmalı."); setLoading(false); return; }
      // --- Firebase bağlantısı buraya ---
      // import { signInWithEmailAndPassword } from "firebase/auth";
      // const result = await signInWithEmailAndPassword(auth, email, pw);
      // --- Supabase bağlantısı buraya ---
      // const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw });
      const uid = `uid_${btoa(email).replace(/=/g,"")}`;
      const user = { uid, email: email.trim(), username: uname.trim() || email.split("@")[0] };
      LS.set("pv_session", user);
      onLogin(user);
    }, 700);
  };

  const inp = {
    width:"100%", padding:"13px 16px", borderRadius:13, boxSizing:"border-box",
    background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
    color:"#f5f5f5", fontSize:14, outline:"none",
    fontFamily:"'Inter',Arial,sans-serif",
  };

  return (
    <div style={{
      minHeight:"100dvh", background:"#080810",
      backgroundImage:"radial-gradient(ellipse 100% 55% at 50% 0%,rgba(220,38,38,0.2) 0%,transparent 65%)",
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      padding:"24px 20px", fontFamily:"'Inter',Arial,sans-serif",
    }}>
      <style>{`
        @keyframes float2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .auth-inp:focus { border-color:rgba(220,38,38,0.6)!important; }
      `}</style>

      <div style={{animation:"float2 3s ease-in-out infinite",marginBottom:24}}>
        <Pokeball size={92} glow />
      </div>

      <div style={{textAlign:"center",marginBottom:24,animation:"fadeUp 0.5s ease both"}}>
        <div style={{fontFamily:"'Bebas Neue',cursive,Arial,sans-serif",fontSize:34,letterSpacing:4,color:"#fff",lineHeight:1}}>
          POKÉ<span style={{color:"#DC2626"}}>VALUE</span>
        </div>
        <div style={{fontSize:11,color:"#444",letterSpacing:2,marginTop:5}}>KART PORTFÖY TAKİP SİSTEMİ</div>
      </div>

      <div style={{width:"100%",maxWidth:360,animation:"fadeUp 0.6s 0.1s ease both",opacity:0,animationFillMode:"forwards"}}>
        <div style={{background:"rgba(255,255,255,0.04)",backdropFilter:"blur(24px)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:22,padding:"24px 22px",boxShadow:"0 24px 64px rgba(0,0,0,0.7)"}}>

          {/* Toggle */}
          <div style={{display:"flex",background:"rgba(0,0,0,0.3)",borderRadius:11,padding:4,marginBottom:20}}>
            {["login","signup"].map(m=>(
              <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{flex:1,padding:"9px 0",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",border:"none",transition:"all 0.2s",
                background:mode===m?"rgba(220,38,38,0.4)":"transparent",color:mode===m?"#FC8181":"#555",
              }}>{m==="login"?"Giriş Yap":"Kayıt Ol"}</button>
            ))}
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:11}}>
            {mode==="signup" && (
              <input className="auth-inp" value={uname} onChange={e=>setUname(e.target.value)}
                placeholder="Kullanıcı adı" style={inp}/>
            )}
            <input className="auth-inp" type="email" value={email} onChange={e=>setEmail(e.target.value)}
              placeholder="E-posta" style={inp}/>
            <input className="auth-inp" type="password" value={pw} onChange={e=>setPw(e.target.value)}
              placeholder="Şifre" style={inp} onKeyDown={e=>e.key==="Enter"&&doLogin(false)}/>
          </div>

          {err && (
            <div style={{marginTop:10,fontSize:12,color:"#FC8181",padding:"8px 12px",background:"rgba(220,38,38,0.1)",borderRadius:10,border:"1px solid rgba(220,38,38,0.2)"}}>
              ⚠️ {err}
            </div>
          )}

          <button onClick={()=>doLogin(false)} disabled={loading}
            style={{width:"100%",marginTop:16,padding:"14px 0",borderRadius:13,fontSize:15,fontWeight:700,cursor:"pointer",
              background:loading?"rgba(220,38,38,0.3)":"linear-gradient(135deg,#DC2626,#991B1B)",
              color:"#fff",border:"none",letterSpacing:0.5,
              boxShadow:loading?"none":"0 8px 24px rgba(220,38,38,0.35)",
              transition:"all 0.15s",
          }}>
            {loading?"⏳ Yükleniyor...":mode==="login"?"Giriş Yap →":"Hesap Oluştur →"}
          </button>

          <div style={{marginTop:10,display:"flex",justifyContent:"center"}}>
            <button onClick={()=>doLogin(true)}
              style={{fontSize:12,fontWeight:600,padding:"9px 20px",borderRadius:11,cursor:"pointer",
                background:"rgba(255,255,255,0.05)",color:"#888",border:"1px solid rgba(255,255,255,0.1)",
                transition:"all 0.15s",
              }}
              onMouseEnter={e=>{e.target.style.background="rgba(255,255,255,0.09)";e.target.style.color="#ccc";}}
              onMouseLeave={e=>{e.target.style.background="rgba(255,255,255,0.05)";e.target.style.color="#888";}}>
              ⚡ Demo Girişi Yap
            </button>
          </div>

        </div>
      </div>
      <div style={{marginTop:18,fontSize:10,color:"#222",textAlign:"center"}}>
        Veriler tarayıcınızda saklanır · Gerçek para içermez
      </div>
    </div>
  );
}

// ─── SHARED UI ATOMS ──────────────────────────────────────────
function Badge({ change }) {
  const up = change >= 0;
  return (
    <span style={{fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:20,whiteSpace:"nowrap",
      color:up?"#22C55E":"#EF4444",
      background:up?"rgba(34,197,94,0.12)":"rgba(239,68,68,0.12)",
      border:`1px solid ${up?"rgba(34,197,94,0.25)":"rgba(239,68,68,0.25)"}`,
    }}>{up?"▲":"▼"} {Math.abs(change).toFixed(1)}%</span>
  );
}

function Spark({ data, color }) {
  const W=52,H=20,mn=Math.min(...data),mx=Math.max(...data);
  const pts=data.map((v,i)=>`${(i/(data.length-1))*W},${H-((v-mn)/(mx-mn||1))*H}`).join(" ");
  return (
    <svg width={W} height={H} style={{overflow:"visible",display:"block"}}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  );
}

function CardArt({ card, w=44, h=60, hovered=false, big=false }) {
  const rc=RC[card?.rarity]||"#555", fs=big?52:w>55?28:18, br=big?12:7;
  if (!card) return null;
  return (
    <div style={{width:w,height:h,borderRadius:br,overflow:"hidden",flexShrink:0,
      background:`linear-gradient(145deg,${card.c1},${card.c2})`,
      border:`${big?2:1.5}px solid ${hovered?rc:rc+"66"}`,
      boxShadow:hovered?`0 0 ${big?28:12}px ${rc}88`:card.foil?`0 0 ${big?14:7}px ${rc}44`:"none",
      transition:"box-shadow 0.25s,border-color 0.25s",
      display:"flex",flexDirection:"column",position:"relative",
    }}>
      <div style={{position:"absolute",inset:3,borderRadius:Math.max(br-2,1),border:"1px solid rgba(255,255,255,0.18)",pointerEvents:"none"}}/>
      {card.foil&&<div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(255,255,255,0) 30%,rgba(255,255,255,0.1) 50%,rgba(255,255,255,0) 70%)",pointerEvents:"none"}}/>}
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",fontSize:fs,lineHeight:1,paddingTop:big?8:4,
        transform:hovered?"scale(1.14)":"scale(1)",
        filter:hovered?`drop-shadow(0 0 ${big?12:6}px ${card.c2})`:"none",
        transition:"transform 0.25s,filter 0.25s",
      }}>{card.emoji}</div>
      <div style={{background:"rgba(0,0,0,0.65)",padding:big?"5px 6px":"2px 4px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:3}}>
        <span style={{fontFamily:"'Bebas Neue',cursive,Arial,sans-serif",fontSize:big?11:6,color:"rgba(255,255,255,0.85)",letterSpacing:0.5,lineHeight:1.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:big?90:w-12}}>{card.name}</span>
        {card.foil&&<span style={{fontSize:big?10:6,color:rc,flexShrink:0}}>✦</span>}
      </div>
    </div>
  );
}

// ─── BINDER CARD ──────────────────────────────────────────────
function BinderCard({ card, onClick }) {
  const [hov,setHov]=useState(false);
  const [mx,setMx]=useState(0.5),[my,setMy]=useState(0.5);
  const ref=useRef(null);
  const rc=RC[card?.rarity]||"#555";
  const up=(card?.change||0)>=0;
  const W=115,H=160;
  if(!card) return null;
  const onMove=(e)=>{if(!ref.current)return;const r=ref.current.getBoundingClientRect();setMx((e.clientX-r.left)/r.width);setMy((e.clientY-r.top)/r.height);};
  return (
    <div ref={ref} onClick={()=>onClick(card)}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>{setHov(false);setMx(0.5);setMy(0.5);}} onMouseMove={onMove}
      style={{display:"flex",flexDirection:"column",alignItems:"center",cursor:"pointer",perspective:700}}>
      <div style={{transform:hov?`translateY(-10px) rotateY(${(mx-0.5)*16}deg) rotateX(${(0.5-my)*10}deg) scale(1.06)`:"translateY(0) rotateY(0) rotateX(0) scale(1)",transition:hov?"transform 0.1s ease-out":"transform 0.45s cubic-bezier(0.34,1.56,0.64,1)",filter:hov?`drop-shadow(0 18px 30px ${rc}77)`:"drop-shadow(0 4px 12px rgba(0,0,0,0.8))",transformStyle:"preserve-3d"}}>
        <div style={{width:W,height:H,borderRadius:11,background:`linear-gradient(145deg,${card.c1} 0%,${card.c2} 100%)`,border:`2px solid ${hov?rc:rc+"55"}`,overflow:"hidden",position:"relative",transition:"border-color 0.25s"}}>
          <div style={{position:"absolute",inset:0,pointerEvents:"none",backgroundImage:"radial-gradient(circle,rgba(255,255,255,0.07) 1px,transparent 1px)",backgroundSize:"10px 10px"}}/>
          <div style={{position:"absolute",inset:5,borderRadius:7,border:"1px solid rgba(255,255,255,0.2)",pointerEvents:"none"}}/>
          {card.foil&&<div style={{position:"absolute",inset:0,pointerEvents:"none",background:`radial-gradient(ellipse at ${mx*100}% ${my*100}%,rgba(255,255,255,0.18) 0%,transparent 60%)`,mixBlendMode:"screen"}}/>}
          {card.foil&&hov&&<div style={{position:"absolute",inset:0,pointerEvents:"none",opacity:0.15,background:`linear-gradient(${mx*180}deg,#FF6B6B,#FFD700,#7DFF6B,#6BB5FF,#C56BFF)`}}/>}
          <div style={{position:"absolute",top:8,left:8,right:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:6,fontWeight:800,padding:"2px 5px",borderRadius:8,background:"rgba(0,0,0,0.65)",color:rc}}>{card.rarity.slice(0,11).toUpperCase()}</span>
            <span style={{fontSize:6,fontWeight:700,padding:"2px 5px",borderRadius:8,background:"rgba(0,0,0,0.65)",color:"#fff"}}>HP 280</span>
          </div>
          <div style={{position:"absolute",top:"18%",left:0,right:0,bottom:"25%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:56,lineHeight:1,transform:hov?"scale(1.12)":"scale(1)",filter:hov?`drop-shadow(0 0 14px ${card.c2})`:"none",transition:"transform 0.3s,filter 0.3s"}}>{card.emoji}</div>
          <div style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(to top,rgba(0,0,0,0.9) 0%,rgba(0,0,0,0.5) 70%,transparent 100%)",padding:"18px 8px 7px"}}>
            <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:13,color:"#fff",letterSpacing:1,marginBottom:2}}>{card.name}</div>
            <div style={{fontSize:7,color:"rgba(255,255,255,0.45)",marginBottom:3}}>{card.set}</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:11,color:"#FFD700"}}>{fv(card.value)}</span>
              <span style={{fontSize:9,fontWeight:700,color:up?"#22C55E":"#EF4444"}}>{up?"▲":"▼"} {Math.abs(card.change).toFixed(1)}%</span>
            </div>
          </div>
          {card.grade!=="Raw"&&<div style={{position:"absolute",bottom:7,right:7,fontSize:6,fontWeight:800,padding:"2px 4px",borderRadius:4,background:"rgba(37,99,235,0.85)",color:"#fff"}}>{card.grade}</div>}
          {card.foil&&<div style={{position:"absolute",top:25,right:7,fontSize:10,color:"#FFD700",filter:hov?"drop-shadow(0 0 5px #FFD700)":"none",transition:"filter 0.25s"}}>✦</div>}
        </div>
        <div style={{width:W,height:Math.round(H*0.27),overflow:"hidden",transform:"scaleY(-1)",opacity:hov?0.22:0.07,transition:"opacity 0.35s",maskImage:"linear-gradient(to bottom,rgba(0,0,0,0.6) 0%,transparent 100%)",WebkitMaskImage:"linear-gradient(to bottom,rgba(0,0,0,0.6) 0%,transparent 100%)",pointerEvents:"none",borderRadius:"0 0 11px 11px",background:`linear-gradient(145deg,${card.c1},${card.c2})`,display:"flex",alignItems:"flex-start",justifyContent:"center",fontSize:46,paddingTop:8}}>{card.emoji}</div>
      </div>
      <div style={{marginTop:6,textAlign:"center",width:W,opacity:hov?1:0.55,transition:"opacity 0.25s"}}>
        <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:11,color:"#ddd",letterSpacing:0.8,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{card.name}</div>
        <div style={{fontSize:10,color:rc,fontWeight:600}}>{fv(card.value)}</div>
      </div>
    </div>
  );
}

// ─── DETAIL DRAWER ────────────────────────────────────────────
function DetailDrawer({ card, onClose }) {
  const [vis,setVis]=useState(false);
  useEffect(()=>{if(card)setTimeout(()=>setVis(true),10);else setVis(false);},[card]);
  const close=()=>{setVis(false);setTimeout(onClose,320);};
  if(!card&&!vis) return null;
  const rc=RC[card?.rarity]||"#555";
  const up=(card?.change||0)>=0;
  const hist=card?genHistory(card.value,card.change):[];
  const mn=Math.min(...hist),mxH=Math.max(...hist);
  const CW=270,CH=86;
  const pts=hist.map((v,i)=>`${(i/(hist.length-1))*CW},${CH-((v-mn)/(mxH-mn||1))*(CH-10)-4}`);
  const lp=`M${pts[0]} ${pts.slice(1).map(p=>`L${p}`).join(" ")}`;
  const ap=`${lp} L${CW},${CH} L0,${CH} Z`;
  const lc=up?"#22C55E":"#EF4444";
  return (
    <>
      <div onClick={close} style={{position:"fixed",inset:0,zIndex:80,background:"rgba(0,0,0,0.72)",backdropFilter:"blur(6px)",opacity:vis?1:0,transition:"opacity 0.28s"}}/>
      <div style={{position:"fixed",top:0,right:0,bottom:0,zIndex:90,width:"min(360px,95vw)",background:"linear-gradient(160deg,#13131f 0%,#0a0a10 100%)",borderLeft:"1px solid rgba(255,255,255,0.07)",boxShadow:"-16px 0 60px rgba(0,0,0,0.85)",transform:vis?"translateX(0)":"translateX(100%)",transition:"transform 0.32s cubic-bezier(0.4,0,0.2,1)",overflowY:"auto"}}>
        <button onClick={close} style={{position:"absolute",top:14,right:14,zIndex:10,width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",color:"#888",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"sans-serif"}}>✕</button>
        {card&&(
          <>
            <div style={{padding:"30px 24px 20px",background:`linear-gradient(160deg,${rc}18 0%,transparent 60%)`,borderBottom:"1px solid rgba(255,255,255,0.06)",display:"flex",flexDirection:"column",alignItems:"center"}}>
              <CardArt card={card} w={130} h={180} hovered big/>
              <div style={{textAlign:"center",marginTop:14}}>
                <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:22,letterSpacing:1,color:"#f5f5f5"}}>{card.name}</div>
                <div style={{fontSize:11,color:"#555",marginTop:2}}>{card.set}</div>
                <div style={{display:"flex",justifyContent:"center",gap:7,marginTop:8,flexWrap:"wrap"}}>
                  <span style={{fontSize:10,padding:"2px 9px",borderRadius:20,background:`${rc}22`,color:rc,border:`1px solid ${rc}44`,fontWeight:600}}>{card.rarity}</span>
                  {card.grade!=="Raw"&&<span style={{fontSize:10,padding:"2px 9px",borderRadius:20,background:"rgba(37,99,235,0.15)",color:"#60A5FA",border:"1px solid rgba(37,99,235,0.3)",fontWeight:600}}>{card.grade}</span>}
                </div>
              </div>
            </div>
            <div style={{padding:"16px 24px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                <div>
                  <div style={{fontSize:9,color:"#444",letterSpacing:1.5,marginBottom:4}}>GÜNCEL DEĞER</div>
                  <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:30,color:"#f5f5f5",lineHeight:1}}>₺{card.value.toLocaleString("tr-TR")}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:9,color:"#444",letterSpacing:1.5,marginBottom:4}}>24S DEĞİŞİM</div>
                  <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:22,color:lc,lineHeight:1}}>{up?"▲":"▼"} {Math.abs(card.change).toFixed(1)}%</div>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
                {[["Foil",card.foil?"Evet ✓":"Hayır"],["Derece",card.grade],["Set",card.set],["Tür",card.rarity]].map(([k,v])=>(
                  <div key={k} style={{padding:"9px 11px",borderRadius:10,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.06)"}}>
                    <div style={{fontSize:8,color:"#444",letterSpacing:1,marginBottom:3}}>{k.toUpperCase()}</div>
                    <div style={{fontSize:11,color:"#ccc",fontWeight:500}}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:9,color:"#444",letterSpacing:1.5,marginBottom:7}}>FİYAT GEÇMİŞİ (30 GÜN)</div>
              <div style={{position:"relative",borderRadius:12,overflow:"hidden",height:CH+2}}>
                <div style={{filter:"blur(3px)",opacity:0.4,pointerEvents:"none"}}>
                  <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} style={{display:"block"}}>
                    <defs><linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={lc} stopOpacity="0.4"/><stop offset="100%" stopColor={lc} stopOpacity="0"/></linearGradient></defs>
                    <path d={ap} fill="url(#cg2)"/>
                    <path d={lp} fill="none" stroke={lc} strokeWidth="2" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div style={{position:"absolute",inset:0,background:"linear-gradient(to bottom,transparent,rgba(10,10,16,0.92))",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:7}}>
                  <div style={{width:36,height:36,borderRadius:"50%",background:"rgba(255,215,0,0.1)",border:"1.5px solid rgba(255,215,0,0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🔒</div>
                  <div style={{fontSize:10,color:"#999",textAlign:"center",lineHeight:1.6}}>Premium Özellik<br/><span style={{color:"#555"}}>Fiyat Geçmişi</span></div>
                  <button style={{fontSize:11,fontWeight:700,padding:"6px 18px",borderRadius:20,cursor:"pointer",background:"linear-gradient(135deg,#B7950B,#F39C12)",color:"#000",border:"none",boxShadow:"0 4px 14px rgba(243,156,18,0.3)"}}>✦ Premium'a Geç</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

// ─── TAB VIEWS ────────────────────────────────────────────────
function DashboardView({ cards, onCardClick }) {
  const total = (cards||[]).reduce((s,c)=>s+(c?.value||0),0);
  const top3  = [...(cards||[])].sort((a,b)=>b.value-a.value).slice(0,3);
  const rankC = ["#FFD700","#C0C0C0","#CD7F32"];
  return (
    <div style={{padding:"16px 14px"}}>
      <div style={{background:"linear-gradient(135deg,#160008,#080018,#080808)",border:"1px solid rgba(220,38,38,0.2)",borderRadius:20,padding:18,marginBottom:16,position:"relative",overflow:"hidden",boxShadow:"0 8px 40px rgba(220,38,38,0.07)"}}>
        <div style={{position:"absolute",top:-30,right:-30,width:140,height:140,borderRadius:"50%",background:"radial-gradient(circle,rgba(220,38,38,0.18) 0%,transparent 70%)"}}/>
        <div style={{fontSize:9,color:"#555",letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Toplam Portföy Değeri</div>
        <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:42,color:"#DC2626",letterSpacing:2,lineHeight:1,textShadow:"0 0 32px rgba(220,38,38,0.45)"}}>₺{total.toLocaleString("tr-TR")}</div>
        <div style={{display:"flex",gap:16,marginTop:12,flexWrap:"wrap"}}>
          {[["Kart",(cards||[]).length],["Foil",(cards||[]).filter(c=>c.foil).length],["Dereceli",(cards||[]).filter(c=>c.grade!=="Raw").length],["Ort.",`₺${Math.round(total/Math.max((cards||[]).length,1)).toLocaleString("tr-TR")}`]].map(([l,v])=>(
            <div key={l}><div style={{fontSize:14,color:"#eee",fontWeight:600}}>{v}</div><div style={{fontSize:9,color:"#444",marginTop:1}}>{l}</div></div>
          ))}
        </div>
      </div>
      <div style={{fontSize:9,color:"#444",letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>En Değerli 3 Kart</div>
      <div style={{display:"flex",gap:7,marginBottom:16}}>
        {top3.map((card,i)=>(
          <div key={card.id} onClick={()=>onCardClick(card)}
            style={{flex:1,padding:"12px 8px",borderRadius:16,cursor:"pointer",background:i===0?"linear-gradient(135deg,#2a1f00,#1a1200)":"rgba(255,255,255,0.03)",border:`1px solid ${i===0?"#FFD70033":"rgba(255,255,255,0.07)"}`,textAlign:"center",transition:"transform 0.2s"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-4px) scale(1.03)"}
            onMouseLeave={e=>e.currentTarget.style.transform="none"}>
            <div style={{fontSize:8,color:rankC[i],letterSpacing:1,marginBottom:4,fontWeight:700}}>#{i+1}</div>
            <div style={{display:"flex",justifyContent:"center",marginBottom:5}}><CardArt card={card} w={58} h={80}/></div>
            <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:12,color:"#E53E3E"}}>{fv(card.value)}</div>
            <div style={{marginTop:4,display:"flex",justifyContent:"center"}}><Badge change={card.change}/></div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
        {[
          {label:"En Değerli",  val:top3[0]?.name||"-", sub:top3[0]?fv(top3[0].value):""},
          {label:"En Yüksek ▲", val:[...(cards||[])].sort((a,b)=>b.change-a.change)[0]?.name||"-", sub:`+${([...(cards||[])].sort((a,b)=>b.change-a.change)[0]?.change||0).toFixed(1)}%`},
        ].map(s=>(
          <div key={s.label} style={{padding:"13px 14px",borderRadius:14,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{fontSize:9,color:"#444",letterSpacing:1,marginBottom:5}}>{s.label.toUpperCase()}</div>
            <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:14,color:"#f0f0f0",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.val}</div>
            <div style={{fontSize:11,color:"#DC2626",fontWeight:600,marginTop:2}}>{s.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CollectionView({ cards, onCardClick }) {
  const [filter,setFilter]=useState("all");
  const [q,setQ]=useState("");
  const safeCards=cards||[];
  const vis=safeCards.filter(c=>{
    if(filter==="foil"&&!c.foil)return false;
    if(filter==="graded"&&c.grade==="Raw")return false;
    if(q&&!c.name.toLowerCase().includes(q.toLowerCase()))return false;
    return true;
  });
  return (
    <div style={{padding:"14px 14px 8px"}}>
      <div style={{display:"flex",gap:5,marginBottom:12,padding:5,background:"rgba(255,255,255,0.03)",backdropFilter:"blur(16px)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14}}>
        {[{key:"all",label:"Tümü",cnt:safeCards.length},{key:"foil",label:"✦ Foil",cnt:safeCards.filter(c=>c.foil).length},{key:"graded",label:"🏅 Dereceli",cnt:safeCards.filter(c=>c.grade!=="Raw").length}].map(f=>(
          <button key={f.key} onClick={()=>setFilter(f.key)} style={{flex:1,padding:"7px 4px",borderRadius:10,cursor:"pointer",background:filter===f.key?"linear-gradient(135deg,rgba(220,38,38,0.4),rgba(220,38,38,0.18))":"transparent",border:`1px solid ${filter===f.key?"rgba(220,38,38,0.5)":"transparent"}`,color:filter===f.key?"#FCA5A5":"#555",transition:"all 0.2s",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
            <span style={{fontSize:10,fontWeight:700}}>{f.label}</span>
            <span style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:16,color:filter===f.key?"#fff":"#444",lineHeight:1}}>{f.cnt}</span>
          </button>
        ))}
      </div>
      <div style={{position:"relative",marginBottom:12}}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Koleksiyonda ara..."
          style={{width:"100%",padding:"10px 36px 10px 14px",boxSizing:"border-box",borderRadius:12,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.04)",color:"#f5f5f5",fontSize:12,outline:"none",fontFamily:"'Inter',Arial,sans-serif"}}
          onFocus={e=>e.target.style.borderColor="rgba(220,38,38,0.4)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.08)"}/>
        <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",fontSize:13,opacity:0.3}}>🔍</span>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <div style={{height:1,flex:1,background:"linear-gradient(to right,transparent,rgba(220,38,38,0.3),transparent)"}}/>
        <span style={{fontSize:8,color:"#333",letterSpacing:3}}>KOLEKSİYONUM · {vis.length} KART</span>
        <div style={{height:1,flex:1,background:"linear-gradient(to left,transparent,rgba(220,38,38,0.3),transparent)"}}/>
      </div>
      {vis.length===0
        ?<div style={{textAlign:"center",padding:"50px 0",color:"#333"}}><div style={{fontSize:32,marginBottom:10}}>📭</div><div style={{fontSize:13}}>Eşleşen kart bulunamadı</div></div>
        :<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(115px,1fr))",gap:"24px 10px",justifyItems:"center"}}>{vis.map(card=><BinderCard key={card.id} card={card} onClick={onCardClick}/>)}</div>
      }
    </div>
  );
}

function MarketView({ cards, watchlist, onAddCol, onAddWatch, onCardClick }) {
  const [q,setQ]=useState(""); const [sort,setSort]=useState("value");
  const safeCards=cards||[]; const safeWatch=watchlist||[];
  const vis=[...MARKET_DATA].filter(c=>!q||c.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>sort==="value"?b.value-a.value:sort==="change"?b.change-a.change:a.name.localeCompare(b.name));
  const inC=(id)=>safeCards.some(c=>c.id===id);
  const inW=(id)=>safeWatch.some(c=>c.id===id);
  return (
    <div style={{padding:"14px 14px 8px"}}>
      <div style={{marginBottom:12}}>
        <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:20,color:"#f0f0f0",letterSpacing:1,marginBottom:2}}>Piyasa</div>
        <div style={{fontSize:11,color:"#555"}}>Kartları koleksiyonuna ekle veya takip et</div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        <div style={{flex:1,position:"relative"}}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Piyasada ara..."
            style={{width:"100%",padding:"10px 36px 10px 14px",boxSizing:"border-box",borderRadius:12,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.04)",color:"#f5f5f5",fontSize:12,outline:"none",fontFamily:"'Inter',Arial,sans-serif"}}
            onFocus={e=>e.target.style.borderColor="rgba(220,38,38,0.4)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.08)"}/>
          <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",fontSize:13,opacity:0.3}}>🔍</span>
        </div>
        <select value={sort} onChange={e=>setSort(e.target.value)} style={{padding:"0 10px",borderRadius:12,border:"1px solid rgba(255,255,255,0.08)",background:"#1a1a1a",color:"#aaa",fontSize:11,outline:"none",cursor:"pointer",fontFamily:"'Inter',Arial,sans-serif"}}>
          <option value="value">Değer</option><option value="change">Artış</option><option value="name">İsim</option>
        </select>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
        <div style={{height:1,flex:1,background:"linear-gradient(to right,transparent,rgba(220,38,38,0.3),transparent)"}}/>
        <span style={{fontSize:8,color:"#333",letterSpacing:3}}>PİYASA · {vis.length} KART</span>
        <div style={{height:1,flex:1,background:"linear-gradient(to left,transparent,rgba(220,38,38,0.3),transparent)"}}/>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {vis.map(card=>{
          const rc=RC[card.rarity]||"#555"; const ic=inC(card.id); const iw=inW(card.id);
          return (
            <div key={card.id} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 12px",borderRadius:14,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",transition:"background 0.2s"}}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.05)"}
              onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.03)"}>
              <div onClick={()=>onCardClick(card)} style={{cursor:"pointer"}}><CardArt card={card} w={42} h={56}/></div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:13,color:"#f5f5f5",letterSpacing:0.5,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{card.name}</div>
                <div style={{fontSize:10,color:"#555",marginTop:1}}>{card.set}</div>
                <span style={{fontSize:8,padding:"1px 5px",borderRadius:20,background:`${rc}22`,color:rc,border:`1px solid ${rc}44`,fontWeight:600,marginTop:4,display:"inline-block"}}>{card.rarity}</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3,flexShrink:0,minWidth:60}}>
                <Spark data={genHistory(card.value,card.change)} color={card.change>=0?"#22C55E":"#EF4444"}/>
                <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:13,color:"#f0f0f0"}}>{fv(card.value)}</div>
                <Badge change={card.change}/>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:5,flexShrink:0}}>
                <button onClick={()=>!ic&&onAddCol(card)} style={{fontSize:9,padding:"4px 7px",borderRadius:8,cursor:ic?"default":"pointer",fontWeight:700,whiteSpace:"nowrap",background:ic?"rgba(34,197,94,0.12)":"rgba(220,38,38,0.18)",color:ic?"#22C55E":"#FC8181",border:`1px solid ${ic?"rgba(34,197,94,0.3)":"rgba(220,38,38,0.35)"}`,opacity:ic?0.7:1,transition:"transform 0.1s",fontFamily:"'Inter',Arial,sans-serif"}}
                  onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"} onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>
                  {ic?"✓":"+ Kol."}
                </button>
                <button onClick={()=>!iw&&onAddWatch(card)} style={{fontSize:9,padding:"4px 7px",borderRadius:8,cursor:iw?"default":"pointer",fontWeight:700,whiteSpace:"nowrap",background:iw?"rgba(251,191,36,0.12)":"rgba(255,255,255,0.06)",color:iw?"#FBBF24":"#888",border:`1px solid ${iw?"rgba(251,191,36,0.3)":"rgba(255,255,255,0.1)"}`,opacity:iw?0.7:1,transition:"transform 0.1s",fontFamily:"'Inter',Arial,sans-serif"}}
                  onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"} onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>
                  {iw?"👁️":"👁️ Takip"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WatchlistView({ watchlist, onRemove, onCardClick }) {
  const safe=watchlist||[];
  if(safe.length===0) return (
    <div style={{padding:"70px 20px",textAlign:"center"}}>
      <div style={{fontSize:52,marginBottom:14}}>👁️</div>
      <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:20,color:"#444",letterSpacing:2,marginBottom:8}}>TAKİP LİSTESİ BOŞ</div>
      <div style={{fontSize:12,color:"#333",lineHeight:1.8}}>Piyasa'da "👁️ Takip" butonuna bas</div>
    </div>
  );
  const total=safe.reduce((s,c)=>s+(c?.value||0),0);
  return (
    <div style={{padding:"14px 14px 8px"}}>
      <div style={{background:"rgba(251,191,36,0.06)",border:"1px solid rgba(251,191,36,0.15)",borderRadius:16,padding:"12px 16px",marginBottom:12,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div><div style={{fontSize:9,color:"#888",letterSpacing:2,marginBottom:3}}>TAKİP DEĞERİ</div><div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:26,color:"#FBBF24",letterSpacing:1,lineHeight:1}}>₺{total.toLocaleString("tr-TR")}</div></div>
        <div style={{textAlign:"right"}}><div style={{fontSize:9,color:"#666",letterSpacing:1,marginBottom:3}}>KART</div><div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:30,color:"#FBBF24",lineHeight:1}}>{safe.length}</div></div>
      </div>
      <div style={{fontSize:10,color:"#444",marginBottom:12,display:"flex",alignItems:"center",gap:5}}><span style={{color:"#FBBF24"}}>ⓘ</span>Bu kartlar portföy değerinize dahil değil.</div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {safe.map(card=>{
          const rc=RC[card?.rarity]||"#555";
          return (
            <div key={card.id} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 12px",borderRadius:14,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(251,191,36,0.1)",transition:"all 0.2s"}}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(251,191,36,0.04)";e.currentTarget.style.borderColor="rgba(251,191,36,0.22)";}}
              onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.borderColor="rgba(251,191,36,0.1)";}}>
              <div onClick={()=>onCardClick(card)} style={{cursor:"pointer"}}><CardArt card={card} w={42} h={56}/></div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:13,color:"#f5f5f5",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{card?.name}</div>
                <div style={{fontSize:10,color:"#555",marginTop:1}}>{card?.set}</div>
                <span style={{fontSize:8,padding:"1px 5px",borderRadius:20,background:`${rc}22`,color:rc,border:`1px solid ${rc}44`,fontWeight:600,marginTop:4,display:"inline-block"}}>{card?.rarity}</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3,flexShrink:0}}>
                <Spark data={genHistory(card.value,card.change)} color={card.change>=0?"#22C55E":"#EF4444"}/>
                <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:13,color:"#FBBF24"}}>{fv(card.value)}</div>
                <Badge change={card.change}/>
              </div>
              <button onClick={()=>onRemove(card.id)} style={{fontSize:13,padding:"5px 8px",borderRadius:8,cursor:"pointer",background:"rgba(239,68,68,0.1)",color:"#EF4444",border:"1px solid rgba(239,68,68,0.2)",flexShrink:0,fontFamily:"sans-serif",transition:"transform 0.1s"}}
                onMouseDown={e=>e.currentTarget.style.transform="scale(0.88)"} onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>✕</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── PROFILE MENU ─────────────────────────────────────────────
function ProfileMenu({ user, onLogout, onClose }) {
  return (
    <>
      <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:95}}/>
      <div style={{position:"absolute",top:"calc(100% + 8px)",right:0,zIndex:100,width:190,background:"#1a1a28",border:"1px solid rgba(255,255,255,0.1)",borderRadius:16,boxShadow:"0 16px 48px rgba(0,0,0,0.8)",overflow:"hidden"}}>
        <div style={{padding:"13px 15px",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
          <div style={{fontSize:14,fontWeight:600,color:"#f5f5f5"}}>{user?.username||"Trainer"}</div>
          <div style={{fontSize:11,color:"#555",marginTop:2}}>{user?.email}</div>
        </div>
        {[{icon:"⚙️",label:"Profil Ayarları",action:onClose,danger:false},{icon:"🚪",label:"Çıkış Yap",action:onLogout,danger:true}].map(item=>(
          <button key={item.label} onClick={item.action}
            style={{width:"100%",padding:"11px 15px",display:"flex",alignItems:"center",gap:9,background:"none",border:"none",borderBottom:"1px solid rgba(255,255,255,0.04)",cursor:"pointer",fontSize:13,color:item.danger?"#EF4444":"#ccc",fontFamily:"'Inter',Arial,sans-serif",transition:"background 0.15s"}}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.05)"}
            onMouseLeave={e=>e.currentTarget.style.background="none"}>
            <span style={{fontSize:15}}>{item.icon}</span>{item.label}
          </button>
        ))}
      </div>
    </>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────
export default function App() {
  // 1. Splash screen for 1.5s
  const [splash,   setSplash]   = useState(true);
  // 2. Auth state — loaded from localStorage FIRST
  const [user,     setUser]     = useState(() => LS.get("pv_session", null));
  const [cards,    setCards]    = useState([]);
  const [watchlist,setWatchlist]= useState([]);
  const [tab,      setTab]      = useState("dashboard");
  const [selected, setSelected] = useState(null);
  const [toast,    setToast]    = useState(null);
  const [profOpen, setProfOpen] = useState(false);

  // Splash: hide after 1.5s
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1500);
    return () => clearTimeout(t);
  }, []);

  // Hydrate user data from localStorage when user changes
  useEffect(() => {
    if (!user?.uid) { setCards([]); setWatchlist([]); return; }
    setCards(LS.get(`pv_${user.uid}_cards`, INITIAL_CARDS));
    setWatchlist(LS.get(`pv_${user.uid}_watch`, []));
  }, [user?.uid]);

  // Persist cards
  useEffect(() => {
    if (user?.uid) LS.set(`pv_${user.uid}_cards`, cards);
  }, [cards, user?.uid]);

  // Persist watchlist
  useEffect(() => {
    if (user?.uid) LS.set(`pv_${user.uid}_watch`, watchlist);
  }, [watchlist, user?.uid]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleLogin = (u) => {
    LS.set("pv_session", u);
    setUser(u);
  };

  const handleLogout = () => {
    LS.del("pv_session");
    setUser(null);
    setCards([]);
    setWatchlist([]);
    setProfOpen(false);
    setTab("dashboard");
  };

  const addToCol = (card) => {
    if ((cards||[]).some(c=>c.id===card.id)) return;
    setCards(p=>[...p,card]);
    showToast(`✅ "${card.name}" koleksiyona eklendi`);
  };

  const addToWatch = (card) => {
    if ((watchlist||[]).some(c=>c.id===card.id)) return;
    setWatchlist(p=>[...p,card]);
    showToast(`👁️ "${card.name}" takip listesine eklendi`);
  };

  const avgChange = (cards||[]).length
    ? +((cards||[]).reduce((s,c)=>s+(c?.change||0),0)/(cards||[]).length).toFixed(2)
    : 0;

  const TABS = [
    {key:"dashboard",  icon:"📊", label:"Özet"},
    {key:"collection", icon:"📁", label:"Koleksiyon"},
    {key:"market",     icon:"🏪", label:"Piyasa"},
    {key:"watchlist",  icon:"👁️", label:"Takip"},
  ];

  // ── RENDER ──
  if (splash) return <SplashScreen />;
  if (!user)  return <AuthScreen onLogin={handleLogin} />;

  return (
    <div style={{
      minHeight:"100dvh",
      background:"#080810",
      backgroundImage:"radial-gradient(ellipse 80% 45% at 50% -10%,rgba(220,38,38,0.14) 0%,transparent 60%),radial-gradient(ellipse 50% 35% at 90% 90%,rgba(100,0,200,0.08) 0%,transparent 60%)",
      fontFamily:"'Inter',Arial,sans-serif",
      color:"#f5f5f5",
      display:"flex",
      flexDirection:"column",
    }}>
      <style>{`
        @keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(-12px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:#2a2a2a;border-radius:2px}
        input::placeholder{color:#3a3a3a}
        select option{background:#1a1a1a}
        *{-webkit-tap-highlight-color:transparent;box-sizing:border-box}
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed",top:64,left:"50%",zIndex:200,transform:"translateX(-50%)",background:"linear-gradient(135deg,#18181f,#24141f)",border:"1px solid rgba(220,38,38,0.4)",padding:"11px 20px",borderRadius:14,color:"#f5f5f5",fontSize:13,fontWeight:500,boxShadow:"0 8px 32px rgba(0,0,0,0.7)",animation:"toastIn 0.3s ease",whiteSpace:"nowrap",maxWidth:"90vw"}}>
          {toast}
        </div>
      )}

      <DetailDrawer card={selected} onClose={()=>setSelected(null)}/>

      {/* ── TOP BAR ── */}
      <div style={{position:"sticky",top:0,zIndex:70,background:"rgba(8,8,16,0.94)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(255,255,255,0.07)",padding:"12px 16px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",maxWidth:520,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#DC2626,#991B1B)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 16px rgba(220,38,38,0.45)"}}>
              <Pokeball size={20}/>
            </div>
            <div>
              <div style={{fontFamily:"'Bebas Neue',cursive,Arial",fontSize:19,letterSpacing:2,lineHeight:1}}>POKÉ<span style={{color:"#DC2626"}}>VALUE</span></div>
              <div style={{fontSize:8,color:"#2a2a2a",letterSpacing:1}}>KART TAKİP</div>
            </div>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <Badge change={avgChange}/>
            <div style={{position:"relative"}}>
              <button onClick={()=>setProfOpen(p=>!p)}
                style={{width:34,height:34,borderRadius:"50%",background:"rgba(220,38,38,0.15)",border:"1.5px solid rgba(220,38,38,0.3)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,transition:"transform 0.1s"}}
                onMouseDown={e=>e.currentTarget.style.transform="scale(0.9)"} onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>
                👤
              </button>
              {profOpen && <ProfileMenu user={user} onLogout={handleLogout} onClose={()=>setProfOpen(false)}/>}
            </div>
          </div>
        </div>
      </div>

      {/* ── SCROLLABLE CONTENT ── */}
      <div style={{flex:1,overflowY:"auto",paddingBottom:72,maxWidth:520,margin:"0 auto",width:"100%"}}>
        {tab==="dashboard"  && <DashboardView  cards={cards}     onCardClick={setSelected}/>}
        {tab==="collection" && <CollectionView cards={cards}     onCardClick={setSelected}/>}
        {tab==="market"     && <MarketView     cards={cards}     watchlist={watchlist} onAddCol={addToCol} onAddWatch={addToWatch} onCardClick={setSelected}/>}
        {tab==="watchlist"  && <WatchlistView  watchlist={watchlist} onRemove={id=>setWatchlist(p=>p.filter(c=>c.id!==id))} onCardClick={setSelected}/>}
      </div>

      {/* ── BOTTOM NAV ── */}
      <div style={{
        position:"fixed", bottom:0, left:0, right:0,
        zIndex:75,  /* above content, below drawer (80/90) */
        background:"rgba(8,8,16,0.97)",
        backdropFilter:"blur(24px)",
        borderTop:"1px solid rgba(255,255,255,0.09)",
        boxShadow:"0 -4px 30px rgba(0,0,0,0.7)",
        paddingBottom:"env(safe-area-inset-bottom,0px)",
      }}>
        <div style={{display:"flex",maxWidth:520,margin:"0 auto",padding:"6px 6px 4px"}}>
          {TABS.map(t=>{
            const active=tab===t.key;
            const badge=t.key==="watchlist"&&(watchlist||[]).length>0;
            return (
              <button key={t.key} onClick={()=>setTab(t.key)}
                style={{flex:1,padding:"7px 4px 5px",borderRadius:12,cursor:"pointer",background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:2,position:"relative",transition:"transform 0.1s"}}
                onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"}
                onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}
                onTouchStart={e=>e.currentTarget.style.transform="scale(0.92)"}
                onTouchEnd={e=>e.currentTarget.style.transform="scale(1)"}>
                <div style={{position:"relative"}}>
                  <span style={{fontSize:20,display:"block",transition:"filter 0.2s",filter:active?"drop-shadow(0 0 8px rgba(220,38,38,0.9))":"none"}}>{t.icon}</span>
                  {badge&&<span style={{position:"absolute",top:-3,right:-5,width:14,height:14,borderRadius:"50%",background:"#FBBF24",color:"#000",fontSize:8,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"sans-serif"}}>{(watchlist||[]).length}</span>}
                </div>
                <span style={{fontSize:9,fontWeight:active?700:400,color:active?"#FC8181":"#555",letterSpacing:0.2,transition:"color 0.2s"}}>{t.label}</span>
                {active&&<div style={{position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",width:22,height:2,borderRadius:2,background:"#DC2626",boxShadow:"0 0 8px rgba(220,38,38,0.8)"}}/>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
