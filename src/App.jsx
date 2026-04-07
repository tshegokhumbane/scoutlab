import { useState, useRef, useCallback, useEffect } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, LineChart, Line
} from "recharts";

// ─── FONTS & GLOBAL STYLES ────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;600;700;800&family=JetBrains+Mono:wght@300;400;600&family=Bebas+Neue&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; }
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: #080808; }
    ::-webkit-scrollbar-thumb { background: #1E1E1E; border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: #2E2E2E; }
    input[type=file] { display: none; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.4; } }
    @keyframes scanline { 0% { top: -10%; } 100% { top: 110%; } }
    .fade-up { animation: fadeUp 0.35s ease forwards; }
    .nav-item:hover { opacity: 1 !important; }
    .row-hover:hover { background: #0F0F0F !important; }
    .btn-ghost:hover { border-color: var(--accent) !important; color: var(--accent) !important; }
    .card:hover { border-color: #222 !important; }
    .watchlist-pulse { animation: pulse 2s infinite; }
  `}</style>
);

// ─── SPORT CONFIG ─────────────────────────────────────────────────────────────
const SPORTS = {
  football: {
    label: "Football", icon: "⚽", accent: "#00E676", dim: "#00E67620",
    metrics: ["goals","assists","shots","passes","tackles","dribbles","minutes"],
    radar: ["goals","assists","shots","passes","tackles","dribbles"],
    positions: ["GK","CB","LB","RB","CDM","CM","CAM","LW","RW","ST"],
    statLabels: { goals:"Goals", assists:"Assists", shots:"Shots", passes:"Passes", tackles:"Tackles", dribbles:"Dribbles", minutes:"Mins" }
  },
  cricket: {
    label: "Cricket", icon: "🏏", accent: "#FFD600", dim: "#FFD60020",
    metrics: ["runs","wickets","average","strikeRate","catches","economy","matches"],
    radar: ["runs","wickets","average","strikeRate","catches","economy"],
    positions: ["Batsman","Bowler","All-rounder","Wicket-keeper"],
    statLabels: { runs:"Runs", wickets:"Wkts", average:"Avg", strikeRate:"SR", catches:"Catches", economy:"Econ", matches:"Matches" }
  },
  rugby: {
    label: "Rugby Union", icon: "🏉", accent: "#FF1744", dim: "#FF174420",
    metrics: ["tries","tackles","carries","lineouts","scrums","penaltiesWon","minutes"],
    radar: ["tries","tackles","carries","lineouts","scrums","penaltiesWon"],
    positions: ["Prop","Hooker","Lock","Flanker","No.8","Scrum-half","Fly-half","Centre","Wing","Fullback"],
    statLabels: { tries:"Tries", tackles:"Tackles", carries:"Carries", lineouts:"Lineouts", scrums:"Scrums", penaltiesWon:"Pens Won", minutes:"Mins" }
  }
};

// ─── SAMPLE DATA ──────────────────────────────────────────────────────────────
const SAMPLES = {
  football: [
    { name:"Sipho Ndlovu", position:"ST", age:24, club:"Kaizer Chiefs", nationality:"South Africa", goals:18, assists:7, shots:64, passes:312, tackles:12, dribbles:45, minutes:2430 },
    { name:"Luca Ferreira", position:"CM", age:27, club:"Orlando Pirates", nationality:"South Africa", goals:6, assists:14, shots:28, passes:1240, tackles:89, dribbles:67, minutes:2700 },
    { name:"Thabo Mokoena", position:"CB", age:29, club:"Mamelodi Sundowns", nationality:"South Africa", goals:2, assists:1, shots:8, passes:980, tackles:134, dribbles:12, minutes:2520 },
    { name:"Ruan van Zyl", position:"LW", age:22, club:"SuperSport United", nationality:"South Africa", goals:11, assists:9, shots:48, passes:567, tackles:34, dribbles:78, minutes:2160 },
    { name:"Kagiso Sithole", position:"CDM", age:26, club:"Cape Town City", nationality:"South Africa", goals:3, assists:5, shots:15, passes:1456, tackles:112, dribbles:29, minutes:2610 },
    { name:"Bongani Zwane", position:"RW", age:23, club:"Sekhukhune United", nationality:"South Africa", goals:9, assists:11, shots:39, passes:489, tackles:28, dribbles:92, minutes:1980 },
  ],
  cricket: [
    { name:"Aiden Markram", position:"Batsman", age:29, club:"Titans", nationality:"South Africa", runs:1243, wickets:8, average:48.2, strikeRate:142.3, catches:14, economy:7.2, matches:28 },
    { name:"Kagiso Rabada", position:"Bowler", age:28, club:"Lions", nationality:"South Africa", runs:187, wickets:42, average:18.7, strikeRate:89.4, catches:11, economy:5.8, matches:24 },
    { name:"Temba Bavuma", position:"Batsman", age:33, club:"Lions", nationality:"South Africa", runs:1089, wickets:0, average:41.6, strikeRate:127.8, catches:18, economy:0, matches:26 },
    { name:"Marco Jansen", position:"All-rounder", age:23, club:"Titans", nationality:"South Africa", runs:512, wickets:27, average:26.4, strikeRate:118.2, catches:9, economy:6.4, matches:22 },
    { name:"Gerald Coetzee", position:"Bowler", age:24, club:"Knights", nationality:"South Africa", runs:94, wickets:38, average:19.2, strikeRate:76.3, catches:7, economy:5.2, matches:21 },
  ],
  rugby: [
    { name:"Siya Kolisi", position:"Flanker", age:32, club:"Racing 92", nationality:"South Africa", tries:4, tackles:187, carries:112, lineouts:0, scrums:0, penaltiesWon:23, minutes:1980 },
    { name:"Eben Etzebeth", position:"Lock", age:32, club:"Sharks", nationality:"South Africa", tries:2, tackles:143, carries:78, lineouts:67, scrums:12, penaltiesWon:18, minutes:2100 },
    { name:"Cheslin Kolbe", position:"Fullback", age:30, club:"Toulon", nationality:"South Africa", tries:11, tackles:89, carries:134, lineouts:0, scrums:0, penaltiesWon:14, minutes:1800 },
    { name:"Handré Pollard", position:"Fly-half", age:30, club:"Leicester Tigers", nationality:"South Africa", tries:3, tackles:62, carries:89, lineouts:0, scrums:0, penaltiesWon:41, minutes:2040 },
    { name:"Bongi Mbonambi", position:"Hooker", age:33, club:"Sharks", nationality:"South Africa", tries:5, tackles:98, carries:103, lineouts:78, scrums:134, penaltiesWon:19, minutes:1920 },
  ]
};

const PLAYER_COLORS = ["#00E676","#FFD600","#FF1744","#00B0FF","#E040FB","#FF6D00"];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g,""));
  return lines.slice(1).map(line => {
    const vals = line.split(",").map(v => v.trim());
    const obj = {};
    headers.forEach((h,i) => { obj[h] = isNaN(vals[i]) || vals[i]==="" ? vals[i] : Number(vals[i]); });
    return obj;
  });
}

function normalise(players, keys) {
  const maxVals = {};
  keys.forEach(k => { maxVals[k] = Math.max(...players.map(p => Number(p[k])||0)) || 1; });
  return players.map(p => {
    const obj = { name: p.name };
    keys.forEach(k => { obj[k] = Math.round(((Number(p[k])||0)/maxVals[k])*100); });
    return obj;
  });
}

function getInitials(name) {
  return name.split(" ").map(n=>n[0]).join("").toUpperCase().slice(0,2);
}

function getOverallScore(player, sport) {
  const keys = SPORTS[sport].radar;
  const vals = keys.map(k => Number(player[k])||0);
  const max = Math.max(...vals) || 1;
  return Math.round((vals.reduce((a,b)=>a+b,0)/vals.length/max)*100);
}

// ─── AVATAR ───────────────────────────────────────────────────────────────────
function Avatar({ name, color, size=42 }) {
  return (
    <div style={{
      width:size, height:size, borderRadius:"50%",
      background:`${color}22`, border:`2px solid ${color}66`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700,
      fontSize:size*0.32, color, flexShrink:0, letterSpacing:1
    }}>
      {getInitials(name)}
    </div>
  );
}

// ─── STAT PILL ────────────────────────────────────────────────────────────────
function StatPill({ label, value, accent }) {
  return (
    <div style={{ background:"#0A0A0A", border:"1px solid #161616", borderRadius:4, padding:"10px 16px", minWidth:80 }}>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:18, fontWeight:600, color: accent||"#DDD" }}>{value ?? "—"}</div>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#444", letterSpacing:2, textTransform:"uppercase", marginTop:2 }}>{label}</div>
    </div>
  );
}

// ─── PLAYER PROFILE MODAL ─────────────────────────────────────────────────────
function PlayerProfile({ player, sport, onClose, onWatchlist, isWatchlisted, playerColor }) {
  const cfg = SPORTS[sport];
  const accent = playerColor || cfg.accent;
  const [bio, setBio] = useState("");
  const [loadingBio, setLoadingBio] = useState(false);
  const score = getOverallScore(player, sport);

  const generateBio = async () => {
    setLoadingBio(true);
    setBio("");
    try {
      const res = await fetch("/api/claude", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          messages:[{ role:"user", content:`You are a professional sports analyst. Write a concise scouting bio for this ${cfg.label} player. Cover their playing style, key strengths, areas for development, and overall scouting verdict. Keep it under 150 words. Be specific and use professional language.\n\nPlayer data: ${JSON.stringify(player)}` }]
        })
      });
      const data = await res.json();
      setBio(data.content?.map(b=>b.text||"").join("") || "No bio returned.");
    } catch { setBio("Error generating bio."); }
    setLoadingBio(false);
  };

  // Radar for single player vs pool averages
  const radarData = cfg.radar.map(key => ({
    subject: key,
    player: Math.round((Number(player[key])||0)),
  }));

  return (
    <div style={{ position:"fixed", inset:0, background:"#000000CC", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={onClose}>
      <div className="fade-up" onClick={e=>e.stopPropagation()} style={{
        width:"100%", maxWidth:720, background:"#0A0A0A",
        border:`1px solid ${accent}40`, borderRadius:4,
        maxHeight:"90vh", overflowY:"auto"
      }}>
        {/* Header */}
        <div style={{ padding:"24px 28px", borderBottom:"1px solid #141414", display:"flex", alignItems:"center", gap:20, position:"sticky", top:0, background:"#0A0A0A", zIndex:1 }}>
          <Avatar name={player.name} color={accent} size={54} />
          <div style={{ flex:1 }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:28, fontWeight:800, color:"#EEE", letterSpacing:1 }}>{player.name}</div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#555", marginTop:2 }}>
              {player.position} · {player.club || "—"} · Age {player.age || "—"}
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {/* Overall score */}
            <div style={{ textAlign:"center", padding:"8px 16px", background:`${accent}15`, border:`1px solid ${accent}40`, borderRadius:4 }}>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, color:accent, lineHeight:1 }}>{score}</div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#555", letterSpacing:2 }}>SCORE</div>
            </div>
            <button onClick={onWatchlist} style={{
              fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:1,
              background: isWatchlisted ? "#FFD60020" : "transparent",
              color: isWatchlisted ? "#FFD600" : "#555",
              border:`1px solid ${isWatchlisted ? "#FFD60060" : "#222"}`,
              borderRadius:4, padding:"8px 14px", cursor:"pointer", transition:"all 0.2s"
            }}>
              {isWatchlisted ? "★ LISTED" : "☆ WATCH"}
            </button>
            <button onClick={onClose} style={{ background:"transparent", border:"1px solid #1E1E1E", color:"#555", borderRadius:4, padding:"8px 12px", cursor:"pointer", fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>✕</button>
          </div>
        </div>

        <div style={{ padding:"24px 28px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
          {/* Stats grid */}
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#333", letterSpacing:3, textTransform:"uppercase", marginBottom:14 }}>Statistics</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {cfg.metrics.map(m => (
                <StatPill key={m} label={cfg.statLabels[m]} value={player[m]} accent={accent} />
              ))}
            </div>
          </div>

          {/* Radar */}
          <div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#333", letterSpacing:3, textTransform:"uppercase", marginBottom:14 }}>Attribute Radar</div>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="#1A1A1A" />
                <PolarAngleAxis dataKey="subject" tick={{ fill:"#444", fontSize:9, fontFamily:"'JetBrains Mono',monospace" }} />
                <Radar dataKey="player" stroke={accent} fill={accent} fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Bio */}
        <div style={{ padding:"0 28px 28px" }}>
          <div style={{ background:"#060606", border:"1px solid #141414", borderRadius:4, padding:"18px 20px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#333", letterSpacing:3, textTransform:"uppercase" }}>AI Scouting Bio</div>
              <button onClick={generateBio} disabled={loadingBio} style={{
                fontFamily:"'JetBrains Mono',monospace", fontSize:9, letterSpacing:2,
                background: loadingBio ? "#111" : accent,
                color: loadingBio ? "#444" : "#000",
                border:"none", borderRadius:3, padding:"6px 14px",
                cursor: loadingBio ? "not-allowed" : "pointer", textTransform:"uppercase", fontWeight:700
              }}>
                {loadingBio ? "Writing..." : "Generate Bio"}
              </button>
            </div>
            {bio ? (
              <p style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:"#AAA", lineHeight:1.9 }}>{bio}</p>
            ) : (
              <p style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#2A2A2A" }}>Click Generate Bio for an AI scouting report on this player.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── AI INSIGHT PANEL ─────────────────────────────────────────────────────────
function AIInsightPanel({ players, sport, accent }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!players.length) return;
    setLoading(true); setInsight("");
    try {
      const res = await fetch("/api/claude", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          messages:[{ role:"user", content:`You are an elite ${SPORTS[sport].label} scout. Analyse these players and provide sharp, actionable comparative insights. Highlight standout performers, hidden gems, positional notes, and transfer/recruitment value. Max 250 words. Be direct and professional.\n\n${players.map(p=>JSON.stringify(p)).join("\n")}` }]
        })
      });
      const data = await res.json();
      setInsight(data.content?.map(b=>b.text||"").join("") || "No insight returned.");
    } catch { setInsight("Error generating insight."); }
    setLoading(false);
  };

  return (
    <div style={{ background:"#080808", border:`1px solid #1A1A1A`, borderRadius:4, padding:"20px 24px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#333", letterSpacing:3, textTransform:"uppercase" }}>
          AI Scout Report <span style={{ color:"#2A2A2A" }}>({players.length} players)</span>
        </div>
        <button onClick={generate} disabled={loading||!players.length} style={{
          fontFamily:"'JetBrains Mono',monospace", fontSize:9, letterSpacing:2,
          background: loading ? "#111" : accent,
          color: loading ? "#444" : "#000",
          border:"none", borderRadius:3, padding:"8px 18px",
          cursor: loading||!players.length ? "not-allowed" : "pointer",
          textTransform:"uppercase", fontWeight:700
        }}>
          {loading ? "Analysing..." : "Generate Report"}
        </button>
      </div>
      {insight ? (
        <p style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:"#999", lineHeight:2, whiteSpace:"pre-wrap" }}>{insight}</p>
      ) : (
        <p style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#1E1E1E" }}>Select players and click Generate Report.</p>
      )}
    </div>
  );
}

// ─── PDF EXPORT ───────────────────────────────────────────────────────────────
async function exportToPDF(players, sport, watchlist, aiInsight) {
  const cfg = SPORTS[sport];
  const date = new Date().toLocaleDateString("en-ZA", { year:"numeric", month:"long", day:"numeric" });
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
    * { box-sizing:border-box; margin:0; padding:0; }
    body { background:#fff; color:#111; font-family:'JetBrains Mono',monospace; padding:40px; }
    .header { border-bottom:3px solid #111; padding-bottom:20px; margin-bottom:30px; display:flex; justify-content:space-between; align-items:flex-end; }
    .logo { font-family:'Barlow Condensed',sans-serif; font-size:42px; font-weight:800; letter-spacing:4px; }
    .logo span { color:#888; }
    .meta { font-size:11px; color:#888; text-align:right; line-height:1.8; }
    .section-title { font-size:10px; letter-spacing:3px; text-transform:uppercase; color:#888; margin-bottom:14px; font-weight:400; }
    .player-card { border:1px solid #E0E0E0; border-radius:4px; padding:18px 20px; margin-bottom:12px; page-break-inside:avoid; }
    .player-name { font-family:'Barlow Condensed',sans-serif; font-size:22px; font-weight:800; }
    .player-meta { font-size:10px; color:#888; margin-top:4px; letter-spacing:1px; }
    .stats-grid { display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
    .stat-box { border:1px solid #E8E8E8; padding:8px 14px; border-radius:3px; }
    .stat-val { font-size:18px; font-weight:600; }
    .stat-lbl { font-size:9px; color:#AAA; letter-spacing:2px; text-transform:uppercase; margin-top:2px; }
    .score-badge { background:#111; color:#fff; padding:6px 12px; border-radius:3px; font-family:'Barlow Condensed',sans-serif; font-size:20px; font-weight:800; }
    .watchlist-section { background:#F9F9F9; border:1px solid #E0E0E0; border-radius:4px; padding:18px 20px; margin-bottom:24px; }
    .watchlist-item { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #EEE; font-size:12px; }
    .watchlist-item:last-child { border-bottom:none; }
    .insight-box { border:1px solid #E0E0E0; border-radius:4px; padding:18px 20px; margin-bottom:24px; }
    .insight-text { font-size:12px; line-height:2; color:#555; white-space:pre-wrap; }
    .footer { margin-top:40px; padding-top:16px; border-top:1px solid #E0E0E0; font-size:10px; color:#CCC; display:flex; justify-content:space-between; }
  </style></head><body>
  <div class="header">
    <div class="logo">SCOUT<span>LAB</span></div>
    <div class="meta">
      ${cfg.icon} ${cfg.label} Report<br/>
      Generated: ${date}<br/>
      Players: ${players.length}
    </div>
  </div>

  ${watchlist.length > 0 ? `
  <div class="section-title">Watchlist (${watchlist.length})</div>
  <div class="watchlist-section">
    ${watchlist.map(w => `
      <div class="watchlist-item">
        <span><strong>${w.name}</strong> · ${w.position}</span>
        <span>${w.club||""}</span>
      </div>
    `).join("")}
  </div>` : ""}

  ${aiInsight ? `
  <div class="section-title">AI Scout Report</div>
  <div class="insight-box">
    <p class="insight-text">${aiInsight}</p>
  </div>` : ""}

  <div class="section-title">Player Profiles (${players.length})</div>
  ${players.map(p => {
    const score = getOverallScore(p, sport);
    return `
    <div class="player-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div>
          <div class="player-name">${p.name}</div>
          <div class="player-meta">${p.position||""} · ${p.club||""} · Age ${p.age||"—"} · ${p.nationality||""}</div>
        </div>
        <div class="score-badge">${score}</div>
      </div>
      <div class="stats-grid">
        ${cfg.metrics.map(m => `
          <div class="stat-box">
            <div class="stat-val">${p[m]??'—'}</div>
            <div class="stat-lbl">${cfg.statLabels[m]}</div>
          </div>
        `).join("")}
      </div>
    </div>`;
  }).join("")}

  <div class="footer">
    <span>ScoutLab Analytics Platform</span>
    <span>${date}</span>
  </div>
  </body></html>`;

  const blob = new Blob([html], { type:"text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `ScoutLab_${cfg.label}_Report_${Date.now()}.html`;
  a.click(); URL.revokeObjectURL(url);
}

// ─── WATCHLIST VIEW ───────────────────────────────────────────────────────────
function WatchlistView({ watchlist, allPlayers, sport, accent, onRemove, onProfile, onSelectForCompare, selected }) {
  if (watchlist.length === 0) return (
    <div style={{ textAlign:"center", padding:"80px 0" }}>
      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:48, color:"#1A1A1A", letterSpacing:4 }}>EMPTY</div>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:"#2A2A2A", marginTop:8 }}>Star players from the roster to add them to your watchlist</div>
    </div>
  );

  const players = allPlayers.filter(p => watchlist.includes(p.name));
  const cfg = SPORTS[sport];

  return (
    <div className="fade-up">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:22, fontWeight:700, color:"#CCC", letterSpacing:2 }}>
          WATCHLIST <span style={{ color:accent }}>({watchlist.length})</span>
        </div>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#444" }}>Click a player to view profile</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:12 }}>
        {players.map((p,i) => {
          const score = getOverallScore(p, sport);
          const isSel = selected.includes(p.name);
          return (
            <div key={p.name} className="card" style={{
              background:"#0A0A0A", border:`1px solid ${isSel ? accent+"60" : "#161616"}`,
              borderLeft:`3px solid ${isSel ? accent : "#FFD600"}`,
              borderRadius:4, padding:"16px 18px", cursor:"pointer", transition:"all 0.15s"
            }}
              onClick={() => onProfile(p)}
            >
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <Avatar name={p.name} color="#FFD600" size={38} />
                  <div>
                    <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:18, fontWeight:700, color:"#DDD" }}>{p.name}</div>
                    <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#444", marginTop:2 }}>{p.position} · {p.club||"—"}</div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:24, color:accent }}>{score}</div>
                  <button onClick={e=>{ e.stopPropagation(); onRemove(p.name); }} style={{
                    background:"transparent", border:"1px solid #222", color:"#444",
                    borderRadius:3, padding:"4px 8px", cursor:"pointer", fontSize:11,
                    fontFamily:"'JetBrains Mono',monospace"
                  }}>✕</button>
                </div>
              </div>
              <div style={{ display:"flex", gap:6, marginTop:12, flexWrap:"wrap" }}>
                {cfg.radar.slice(0,4).map(m => (
                  <div key={m} style={{ background:"#060606", border:"1px solid #141414", borderRadius:3, padding:"4px 10px" }}>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#888" }}>{cfg.statLabels[m]}: </span>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#CCC", fontWeight:600 }}>{p[m]??'—'}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── COMPARE VIEW ─────────────────────────────────────────────────────────────
function CompareView({ players, sport, selected, accent }) {
  const cfg = SPORTS[sport];
  const selectedPlayers = players.filter(p => selected.includes(p.name));

  if (selectedPlayers.length < 2) return (
    <div style={{ textAlign:"center", padding:"80px 0" }}>
      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:48, color:"#1A1A1A", letterSpacing:4 }}>SELECT 2+ PLAYERS</div>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:"#2A2A2A", marginTop:8 }}>Choose players from the sidebar to compare them</div>
    </div>
  );

  const normData = normalise(selectedPlayers, cfg.radar);
  const radarShapes = cfg.radar.map(key => {
    const obj = { subject: key };
    selectedPlayers.forEach(p => {
      const norm = normData.find(r=>r.name===p.name)||{};
      obj[p.name] = norm[key]||0;
    });
    return obj;
  });

  const barData = cfg.metrics.filter(m=>m!=="minutes"&&m!=="matches").map(m => {
    const obj = { metric: cfg.statLabels[m] };
    selectedPlayers.forEach(p => { obj[p.name] = Number(p[m])||0; });
    return obj;
  });

  return (
    <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:28 }}>
      {/* Player header cards */}
      <div style={{ display:"grid", gridTemplateColumns:`repeat(${selectedPlayers.length},1fr)`, gap:12 }}>
        {selectedPlayers.map((p,i) => {
          const score = getOverallScore(p, sport);
          return (
            <div key={p.name} style={{ background:"#0A0A0A", border:`1px solid ${PLAYER_COLORS[i]}30`, borderTop:`3px solid ${PLAYER_COLORS[i]}`, borderRadius:4, padding:"16px 18px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
                <Avatar name={p.name} color={PLAYER_COLORS[i]} size={40} />
                <div>
                  <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:18, fontWeight:700, color:"#DDD" }}>{p.name}</div>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#444" }}>{p.position} · Age {p.age||"—"}</div>
                </div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, color:PLAYER_COLORS[i], lineHeight:1 }}>{score}</div>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#444", letterSpacing:2 }}>OVERALL<br/>SCORE</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Radar */}
      <div style={{ background:"#080808", border:"1px solid #141414", borderRadius:4, padding:"20px 24px" }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#333", letterSpacing:3, textTransform:"uppercase", marginBottom:16 }}>Performance Radar</div>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap", marginBottom:12 }}>
          {selectedPlayers.map((p,i) => (
            <div key={p.name} style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:PLAYER_COLORS[i] }} />
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#888" }}>{p.name}</span>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={380}>
          <RadarChart data={radarShapes} cx="50%" cy="50%" outerRadius="72%">
            <PolarGrid stroke="#1A1A1A" />
            <PolarAngleAxis dataKey="subject" tick={{ fill:"#444", fontSize:10, fontFamily:"'JetBrains Mono',monospace" }} />
            <PolarRadiusAxis angle={30} domain={[0,100]} tick={{ fill:"#2A2A2A", fontSize:9 }} />
            {selectedPlayers.map((p,i) => (
              <Radar key={p.name} name={p.name} dataKey={p.name}
                stroke={PLAYER_COLORS[i]} fill={PLAYER_COLORS[i]} fillOpacity={0.08} strokeWidth={2} />
            ))}
            <Legend wrapperStyle={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#555" }} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Bar comparison */}
      <div style={{ background:"#080808", border:"1px solid #141414", borderRadius:4, padding:"20px 24px" }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#333", letterSpacing:3, textTransform:"uppercase", marginBottom:16 }}>Head-to-Head Stats</div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={barData} margin={{ left:0, right:20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#111" />
            <XAxis dataKey="metric" tick={{ fill:"#444", fontSize:10, fontFamily:"'JetBrains Mono',monospace" }} />
            <YAxis tick={{ fill:"#333", fontSize:10, fontFamily:"'JetBrains Mono',monospace" }} />
            <Tooltip contentStyle={{ background:"#0D0D0D", border:"1px solid #222", fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#CCC" }} cursor={{ fill:"#ffffff06" }} />
            <Legend wrapperStyle={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#555" }} />
            {selectedPlayers.map((p,i) => (
              <Bar key={p.name} dataKey={p.name} fill={PLAYER_COLORS[i]} radius={[2,2,0,0]} fillOpacity={0.9} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* AI Insight */}
      <AIInsightPanel players={selectedPlayers} sport={sport} accent={accent} />
    </div>
  );
}

// ─── ROSTER VIEW ─────────────────────────────────────────────────────────────
function RosterView({ players, sport, accent, selected, onSelect, onProfile, watchlist, onWatchlist }) {
  const cfg = SPORTS[sport];
  const [sortKey, setSortKey] = useState(cfg.metrics[0]);
  const [filterPos, setFilterPos] = useState("All");
  const positions = ["All", ...cfg.positions.filter(pos => players.some(p => p.position === pos))];
  const filtered = players
    .filter(p => filterPos === "All" || p.position === filterPos)
    .sort((a,b) => (Number(b[sortKey])||0) - (Number(a[sortKey])||0));

  return (
    <div className="fade-up">
      {/* Controls */}
      <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#444", letterSpacing:2, marginRight:4 }}>POSITION:</div>
        {positions.map(pos => (
          <button key={pos} onClick={() => setFilterPos(pos)} style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:1,
            background: filterPos===pos ? accent : "transparent",
            color: filterPos===pos ? "#000" : "#555",
            border:`1px solid ${filterPos===pos ? accent : "#1E1E1E"}`,
            borderRadius:3, padding:"5px 12px", cursor:"pointer", fontWeight: filterPos===pos ? 700 : 400
          }}>{pos}</button>
        ))}
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#444", letterSpacing:2 }}>SORT:</span>
          <select value={sortKey} onChange={e=>setSortKey(e.target.value)} style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:10, background:"#0A0A0A",
            color:"#888", border:"1px solid #1E1E1E", borderRadius:3, padding:"5px 10px", cursor:"pointer"
          }}>
            {cfg.metrics.map(m => <option key={m} value={m}>{cfg.statLabels[m]}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ borderBottom:"1px solid #141414" }}>
              <th style={TH}>#</th>
              <th style={TH}>Player</th>
              <th style={TH}>Pos</th>
              <th style={TH}>Age</th>
              <th style={TH}>Club</th>
              {cfg.metrics.map(m => <th key={m} style={TH}>{cfg.statLabels[m]}</th>)}
              <th style={TH}>Score</th>
              <th style={TH}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => {
              const isSel = selected.includes(p.name);
              const isWatched = watchlist.includes(p.name);
              const score = getOverallScore(p, sport);
              const colorIdx = selected.indexOf(p.name);
              return (
                <tr key={p.name} className="row-hover" style={{
                  background: isSel ? "#0C0C0C" : "transparent",
                  borderLeft:`3px solid ${isSel ? (PLAYER_COLORS[colorIdx]||accent) : "transparent"}`,
                  borderBottom:"1px solid #0D0D0D", cursor:"pointer", transition:"all 0.1s"
                }}>
                  <td style={TD} onClick={()=>onSelect(p.name)}>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#2A2A2A" }}>{i+1}</span>
                  </td>
                  <td style={TD} onClick={()=>onProfile(p)}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <Avatar name={p.name} color={isSel ? (PLAYER_COLORS[colorIdx]||accent) : "#333"} size={30} />
                      <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:16, fontWeight:700, color: isSel ? "#EEE" : "#888" }}>{p.name}</span>
                    </div>
                  </td>
                  <td style={TD} onClick={()=>onSelect(p.name)}><span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:"#555", background:"#0D0D0D", border:"1px solid #161616", padding:"2px 7px", borderRadius:3 }}>{p.position}</span></td>
                  <td style={TD} onClick={()=>onSelect(p.name)}><span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#555" }}>{p.age||"—"}</span></td>
                  <td style={TD} onClick={()=>onSelect(p.name)}><span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#555" }}>{p.club||"—"}</span></td>
                  {cfg.metrics.map(m => (
                    <td key={m} style={TD} onClick={()=>onSelect(p.name)}>
                      <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color: m===sortKey ? accent : "#777" }}>{p[m]??'—'}</span>
                    </td>
                  ))}
                  <td style={TD} onClick={()=>onSelect(p.name)}>
                    <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:accent }}>{score}</span>
                  </td>
                  <td style={TD}>
                    <button onClick={(e)=>{ e.stopPropagation(); onWatchlist(p.name); }} style={{
                      background:"transparent", border:"none",
                      color: isWatched ? "#FFD600" : "#2A2A2A",
                      cursor:"pointer", fontSize:16, lineHeight:1,
                      transition:"all 0.15s"
                    }}>
                      {isWatched ? "★" : "☆"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
const TH = { padding:"10px 14px", textAlign:"left", fontFamily:"'JetBrains Mono',monospace", fontSize:9, letterSpacing:2, textTransform:"uppercase", color:"#333", whiteSpace:"nowrap", fontWeight:400 };
const TD = { padding:"11px 14px", whiteSpace:"nowrap" };

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [sport, setSport] = useState("football");
  const [players, setPlayers] = useState(SAMPLES.football);
  const [selected, setSelected] = useState(["Sipho Ndlovu","Luca Ferreira"]);
  const [watchlist, setWatchlist] = useState([]);
  const [view, setView] = useState("roster"); // roster | compare | watchlist
  const [profilePlayer, setProfilePlayer] = useState(null);
  const [lastAIInsight, setLastAIInsight] = useState("");
  const fileRef = useRef();
  const cfg = SPORTS[sport];
  const accent = cfg.accent;

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
  }, [accent]);

  const handleSport = (s) => {
    setSport(s);
    setPlayers(SAMPLES[s]);
    setSelected(SAMPLES[s].slice(0,2).map(p=>p.name));
    setWatchlist([]);
    setView("roster");
  };

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCSV(ev.target.result);
      if (parsed.length) { setPlayers(parsed); setSelected(parsed.slice(0,2).map(p=>p.name)); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const toggleSelect = (name) => {
    setSelected(prev => prev.includes(name) ? prev.filter(n=>n!==name) : prev.length < 5 ? [...prev,name] : prev);
  };

  const toggleWatchlist = (name) => {
    setWatchlist(prev => prev.includes(name) ? prev.filter(n=>n!==name) : [...prev,name]);
  };

  const selectedPlayers = players.filter(p => selected.includes(p.name));
  const watchlistedPlayers = players.filter(p => watchlist.includes(p.name));

  const handleExport = () => {
    exportToPDF(selectedPlayers.length > 0 ? selectedPlayers : players, sport, watchlistedPlayers, lastAIInsight);
  };

  return (
    <div style={{ minHeight:"100vh", background:"#060606", color:"#E0E0E0" }}>
      <GlobalStyles />

      {/* ── TOPBAR ── */}
      <header style={{ height:58, borderBottom:"1px solid #111", display:"flex", alignItems:"center", padding:"0 28px", gap:20, position:"sticky", top:0, background:"#060606", zIndex:100 }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"baseline", gap:6, marginRight:8 }}>
          <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, letterSpacing:5, color:accent }}>SCOUT</span>
          <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, letterSpacing:5, color:"#1E1E1E" }}>LAB</span>
        </div>

        {/* Sport tabs */}
        <div style={{ display:"flex", gap:2, marginRight:8 }}>
          {Object.entries(SPORTS).map(([key,val]) => (
            <button key={key} onClick={()=>handleSport(key)} style={{
              fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:1,
              background: sport===key ? val.accent : "transparent",
              color: sport===key ? "#000" : "#444",
              border:`1px solid ${sport===key ? val.accent : "#161616"}`,
              borderRadius:3, padding:"5px 14px", cursor:"pointer",
              fontWeight: sport===key ? 700 : 400, transition:"all 0.15s"
            }}>{val.icon} {val.label.toUpperCase()}</button>
          ))}
        </div>

        {/* Nav */}
        <div style={{ display:"flex", gap:0, marginLeft:8, borderLeft:"1px solid #141414", paddingLeft:20 }}>
          {[
            { id:"roster", label:"Roster" },
            { id:"compare", label:`Compare${selected.length>0?` (${selected.length})`:""}` },
            { id:"watchlist", label:`Watchlist${watchlist.length>0?` ★${watchlist.length}`:""}` },
          ].map(v => (
            <button key={v.id} className="nav-item" onClick={()=>setView(v.id)} style={{
              fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:1,
              background:"transparent", border:"none",
              borderBottom:`2px solid ${view===v.id ? accent : "transparent"}`,
              color: view===v.id ? accent : "#444",
              padding:"0 16px", height:57, cursor:"pointer",
              opacity: view===v.id ? 1 : 0.6, transition:"all 0.15s"
            }}>{v.label.toUpperCase()}</button>
          ))}
        </div>

        {/* Actions */}
        <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center" }}>
          <button onClick={()=>fileRef.current.click()} className="btn-ghost" style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:1,
            background:"transparent", color:"#444",
            border:"1px solid #1E1E1E", borderRadius:3, padding:"6px 14px", cursor:"pointer", transition:"all 0.2s"
          }}>↑ CSV</button>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} />
          <button onClick={handleExport} style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:10, letterSpacing:1,
            background:accent, color:"#000", border:"none",
            borderRadius:3, padding:"6px 16px", cursor:"pointer", fontWeight:700
          }}>↓ PDF Export</button>
        </div>
      </header>

      {/* ── BODY ── */}
      <div style={{ display:"grid", gridTemplateColumns:"240px 1fr", minHeight:"calc(100vh - 58px)" }}>

        {/* ── SIDEBAR ── */}
        <aside style={{ borderRight:"1px solid #0E0E0E", padding:"20px 16px", position:"sticky", top:58, height:"calc(100vh - 58px)", overflowY:"auto" }}>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#2A2A2A", letterSpacing:3, textTransform:"uppercase", marginBottom:12 }}>
            Players · {players.length} total
          </div>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#1E1E1E", marginBottom:14, letterSpacing:1 }}>
            Select up to 5 to compare
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:3 }}>
            {players.map((p,i) => {
              const isSel = selected.includes(p.name);
              const isWatched = watchlist.includes(p.name);
              const colorIdx = selected.indexOf(p.name);
              const score = getOverallScore(p, sport);
              return (
                <div key={p.name} style={{
                  display:"flex", alignItems:"center", gap:8,
                  background: isSel ? "#0C0C0C" : "transparent",
                  border:`1px solid ${isSel ? accent+"30" : "#0E0E0E"}`,
                  borderLeft:`3px solid ${isSel ? (PLAYER_COLORS[colorIdx]||accent) : "#0E0E0E"}`,
                  borderRadius:3, padding:"8px 10px", cursor:"pointer", transition:"all 0.1s"
                }}
                  onClick={() => toggleSelect(p.name)}
                >
                  <Avatar name={p.name} color={isSel ? (PLAYER_COLORS[colorIdx]||accent) : "#222"} size={26} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:14, fontWeight:700, color: isSel ? "#DDD" : "#555", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{p.name}</div>
                    <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#333" }}>{p.position}</div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:2 }}>
                    <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:15, color: isSel ? accent : "#2A2A2A" }}>{score}</span>
                    {isWatched && <span style={{ fontSize:10, color:"#FFD600" }}>★</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CSV hint */}
          <div style={{ marginTop:20, padding:"12px", background:"#080808", border:"1px solid #111", borderRadius:3 }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:9, color:"#222", letterSpacing:2, marginBottom:6, textTransform:"uppercase" }}>CSV Columns</div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:8, color:"#1E1E1E", lineHeight:2 }}>
              name, position, age, club,<br/>{cfg.metrics.join(", ")}
            </div>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main style={{ padding:"28px 32px", overflowY:"auto" }}>
          {view === "roster" && (
            <RosterView
              players={players} sport={sport} accent={accent}
              selected={selected} onSelect={toggleSelect}
              onProfile={setProfilePlayer}
              watchlist={watchlist} onWatchlist={toggleWatchlist}
            />
          )}
          {view === "compare" && (
            <CompareView
              players={players} sport={sport} selected={selected} accent={accent}
            />
          )}
          {view === "watchlist" && (
            <WatchlistView
              watchlist={watchlist} allPlayers={players} sport={sport} accent={accent}
              onRemove={toggleWatchlist}
              onProfile={setProfilePlayer}
              onSelectForCompare={toggleSelect}
              selected={selected}
            />
          )}
        </main>
      </div>

      {/* ── PLAYER PROFILE MODAL ── */}
      {profilePlayer && (
        <PlayerProfile
          player={profilePlayer} sport={sport}
          onClose={() => setProfilePlayer(null)}
          onWatchlist={() => toggleWatchlist(profilePlayer.name)}
          isWatchlisted={watchlist.includes(profilePlayer.name)}
          playerColor={PLAYER_COLORS[selected.indexOf(profilePlayer.name)] || cfg.accent}
        />
      )}
    </div>
  );
}
