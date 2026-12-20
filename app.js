// Gemeinsame Logik für die Eltern-Seite (index.html) und die Eintragen-Seite (eintragen.html)

// ===== Einstellungen =====
const CONFIG = {
  // ID des Google Sheets: docs.google.com/spreadsheets/d/<ID>/edit
  sheetId: '12ljSbc0yv0OGamfkUids4UPOPIu8uS3WO3DAsS7Lzjw',
  // Adresse der Apps-Script-Web-App (endet auf /exec), zum Eintragen
  scriptUrl: 'https://script.google.com/macros/s/AKfycbxGj24t3Lqe1fAZeges7jWTNfVKLvJ4Xfxptxw8IoyfPg6kyFKpKHSt3-rfAC8X4KgoQw/exec',
  poll: 20000,
};
// Ohne Sheet läuft alles im Demo-Modus: Eingaben bleiben nur in diesem Browser.
const DEMO = !CONFIG.sheetId;

// [Nr, Phase, Beginn, Team 1, Team 2, SR]
const BASE = [[1,"Gruppe A","12:45","FC Sempach D9","Elitesoccer","Finn"],[2,"Gruppe A","12:56","FC Kickers Luzern Db","FC Kölliken","Finn"],[3,"Gruppe A","13:07","FC Südstern","SC Zofingen Da","Cipo"],[4,"Gruppe B","13:18","FC Sempach D7","Hildisrieder SV","Cipo"],[5,"Gruppe B","13:29","FC Emmenbrücke","FC Schötz","Dario"],[6,"Gruppe B","13:40","SC Zofingen Blau","FC Kickers Luzern Dc","Dario"],[7,"Gruppe A","13:51","SC Zofingen Da","FC Sempach D9","Finn"],[8,"Gruppe A","14:02","Elitesoccer","FC Kickers Luzern Db","Finn"],[9,"Gruppe A","14:13","FC Kölliken","FC Südstern","Cipo"],[10,"Gruppe B","14:24","FC Kickers Luzern Dc","FC Sempach D7","Cipo"],[11,"Gruppe B","14:35","Hildisrieder SV","FC Emmenbrücke","Dario"],[12,"Gruppe B","14:46","FC Schötz","SC Zofingen Blau","Dario"],[13,"Gruppe A","14:57","FC Kölliken","SC Zofingen Da","Finn"],[14,"Gruppe A","15:08","FC Kickers Luzern Db","FC Sempach D9","Finn"],[15,"Gruppe A","15:19","FC Südstern","Elitesoccer","Cipo"],[16,"Gruppe B","15:30","FC Schötz","FC Kickers Luzern Dc","Cipo"],[17,"Gruppe B","15:41","FC Emmenbrücke","FC Sempach D7","Dario"],[18,"Gruppe B","15:52","SC Zofingen Blau","Hildisrieder SV","Dario"],[19,"Gruppe A","16:03","Elitesoccer","SC Zofingen Da","Finn"],[20,"Gruppe A","16:14","FC Sempach D9","FC Kölliken","Finn"],[21,"Gruppe A","16:25","FC Kickers Luzern Db","FC Südstern","Cipo"],[22,"Gruppe B","16:36","Hildisrieder SV","FC Kickers Luzern Dc","Cipo"],[23,"Gruppe B","16:47","FC Sempach D7","FC Schötz","Dario"],[24,"Gruppe B","16:58","FC Emmenbrücke","SC Zofingen Blau","Dario"],[25,"Gruppe A","17:09","SC Zofingen Da","FC Kickers Luzern Db","Finn"],[26,"Gruppe A","17:20","FC Kölliken","Elitesoccer","Finn"],[27,"Gruppe A","17:31","FC Südstern","FC Sempach D9","Cipo"],[28,"Gruppe B","17:42","FC Kickers Luzern Dc","FC Emmenbrücke","Cipo"],[29,"Gruppe B","17:53","FC Schötz","Hildisrieder SV","Dario"],[30,"Gruppe B","18:04","SC Zofingen Blau","FC Sempach D7","Dario"],[31,"Halbfinal 1","18:20","1. Gruppe A","2. Gruppe B","Cipo"],[32,"Halbfinal 2","18:31","1. Gruppe B","2. Gruppe A","Dario"],[33,"Platz 3","18:42","Verlierer HF 1","Verlierer HF 2","Cipo"],[34,"Final","18:53","Sieger HF 1","Sieger HF 2","Dario"]];
const TEAMS = {A:["FC Sempach D9","Elitesoccer","FC Kickers Luzern Db","FC Kölliken","SC Zofingen Da","FC Südstern"],B:["FC Sempach D7","Hildisrieder SV","FC Emmenbrücke","FC Schötz","FC Kickers Luzern Dc","SC Zofingen Blau"]};
const ALL_TEAMS = [...TEAMS.A, ...TEAMS.B];

// Logos (Dateien in logos/). Ohne Logo: Kürzel auf Kachel.
const LOGO = {"FC Sempach D9":"sempach","FC Sempach D7":"sempach","Hildisrieder SV":"hildisrieden","FC Südstern":"suedstern","Elitesoccer":"elitesoccer","FC Kickers Luzern Db":"kickers","FC Kickers Luzern Dc":"kickers","FC Kölliken":"koelliken","SC Zofingen Da":"zofingen","SC Zofingen Blau":"zofingen","FC Emmenbrücke":"emmenbruecke","FC Schötz":"schoetz"};
const ABBR = {"Elitesoccer":"ES","FC Kickers Luzern Db":"KIC","FC Kickers Luzern Dc":"KIC","FC Kölliken":"FCK","SC Zofingen Da":"SCZ","SC Zofingen Blau":"SCZ","FC Emmenbrücke":"FCE","FC Schötz":"FCS"};

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s ?? '').trim().toLowerCase().replace(/\s+/g,' ');
const baseTime = Object.fromEntries(BASE.map(r => [r[0], r[2]]));
const goals = v => { const m = String(v ?? '').trim().match(/^\d+/); return m ? +m[0] : null; };
const hhmm = v => { const m = String(v ?? '').match(/(\d{1,2})[:.](\d{2})/); return m ? m[1].padStart(2,'0')+':'+m[2] : null; };
const toMin = t => { const m = String(t).match(/(\d+):(\d+)/); return m ? +m[1]*60 + +m[2] : 0; };
const fromMin = m => String(Math.floor(m/60)%24).padStart(2,'0') + ':' + String(m%60).padStart(2,'0');
const nowMin = () => { const d = new Date(); return d.getHours()*60 + d.getMinutes(); };

function badge(name, cls = ''){
  if (!name) return `<span class="bd q ${cls}" aria-hidden="true">?</span>`;
  if (LOGO[name]) return `<span class="bd logo ${cls}" aria-hidden="true"><img src="logos/${LOGO[name]}.png" alt=""></span>`;
  const a = ABBR[name] || name.replace(/^(FC|SC|SV)\s+/,'').slice(0,3).toUpperCase();
  return `<span class="bd ${cls}" aria-hidden="true">${esc(a)}</span>`;
}

function mk(o){
  const ph = norm(o.phase); let kind = 'group', group = null, m;
  if (m = ph.match(/gruppe\s*([ab])/)) group = m[1].toUpperCase();
  else if (/halb|hf/.test(ph)) kind = /2/.test(ph) ? 'HF2' : 'HF1';
  else if (/platz\s*3|klein/.test(ph)) kind = 'P3';
  else if (/final/.test(ph)) kind = 'F';
  const g1 = goals(o.g1), g2 = goals(o.g2), live = /l(ä|ae|a)uft|live/i.test(o.status || '');
  return {nr:+o.nr, phase:String(o.phase).trim(), kind, group, time: hhmm(o.time) || baseTime[+o.nr] || '', raw1:String(o.t1||'').trim(), raw2:String(o.t2||'').trim(), g1, g2, sr:String(o.sr||'').trim(), pen:String(o.pen||'').trim(), live, done: g1 !== null && g2 !== null && !live};
}
const label = g => g.group ? 'Gruppe ' + g.group : ({HF1:'Halbfinal 1',HF2:'Halbfinal 2',P3:'Spiel um Platz 3',F:'Final'}[g.kind] || g.phase);

// ===== Daten laden =====
function csv(text){
  const rows = [[]]; let f = '', q = false;
  for (let i = 0; i < text.length; i++){
    const c = text[i];
    if (q){ if (c === '"'){ if (text[i+1] === '"'){ f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ','){ rows.at(-1).push(f); f = ''; }
    else if (c === '\n'){ rows.at(-1).push(f); f = ''; rows.push([]); }
    else if (c !== '\r') f += c;
  }
  rows.at(-1).push(f);
  return rows.filter(r => r.some(x => x.trim() !== ''));
}
async function sheet(name){
  const url = `https://docs.google.com/spreadsheets/d/${CONFIG.sheetId}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}&_=${Date.now()}`;
  const r = await fetch(url, {cache:'no-store'});
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return csv(await r.text());
}
const demoGet = () => { try { return JSON.parse(localStorage.getItem('demo-v1') || '{}'); } catch(e){ return {}; } };
const demoSet = d => { try { localStorage.setItem('demo-v1', JSON.stringify(d)); } catch(e){} };

async function fetchData(){
  if (DEMO){
    const d = demoGet(), G = d.games || {};
    const games = BASE.map(r => { const o = G[r[0]] || {}; return mk({nr:r[0],phase:r[1],time:o.time||r[2],t1:r[3],t2:r[4],sr:r[5],g1:o.g1,g2:o.g2,status:o.status,pen:o.pen}); });
    return {games, info: d.info || ''};
  }
  const rows = await sheet('Spielplan');
  const h = rows[0].map(norm), ix = k => h.indexOf(k);
  if (['nr','phase','beginn','team 1','tore 1','tore 2','team 2'].some(k => ix(k) < 0)) throw new Error('Spalten im Sheet fehlen');
  const col = (r,k) => ix(k) < 0 ? '' : r[ix(k)];
  const games = rows.slice(1).filter(r => goals(col(r,'nr')) !== null).map(r => mk({nr:goals(col(r,'nr')),phase:col(r,'phase'),time:col(r,'beginn'),t1:col(r,'team 1'),g1:col(r,'tore 1'),g2:col(r,'tore 2'),t2:col(r,'team 2'),sr:col(r,'sr'),status:col(r,'status'),pen:col(r,'sieger bei remis')}));
  let info = '';
  try { const ir = await sheet('Info'); const k = ir[0].map(norm).indexOf('hinweis'); info = k >= 0 && ir[1] ? (ir[1][k] || '').trim() : ''; } catch(e) {}
  return {games, info};
}

// Schreiben: {action:'games', updates:[{nr, g1, g2, time, status, pen}]} oder {action:'info', text}
async function saveData(payload, pin){
  if (DEMO){
    const d = demoGet();
    if (payload.action === 'info') d.info = payload.text;
    if (payload.action === 'games'){ d.games ??= {}; for (const u of payload.updates) d.games[u.nr] = {...(d.games[u.nr] || {}), ...u}; }
    demoSet(d); return {ok:true};
  }
  if (!CONFIG.scriptUrl) return {ok:false, error:'Keine Script-Adresse eingetragen'};
  const r = await fetch(CONFIG.scriptUrl, {method:'POST', body: JSON.stringify({...payload, pin})});
  return r.json();
}

// ===== Tabellen & Finalrunde =====
function compute(games){
  function table(gr){
    const gs = games.filter(g => g.group === gr), names = [...TEAMS[gr]];
    gs.forEach(g => [g.raw1,g.raw2].forEach(t => { if (t && !names.includes(t)) names.push(t); }));
    const s = Object.fromEntries(names.map(t => [t,{t,sp:0,s:0,u:0,n:0,gf:0,ga:0,p:0,dir:0}]));
    const played = gs.filter(g => g.done && s[g.raw1] && s[g.raw2]);
    for (const g of played){
      const a = s[g.raw1], b = s[g.raw2];
      a.sp++; b.sp++; a.gf += g.g1; a.ga += g.g2; b.gf += g.g2; b.ga += g.g1;
      if (g.g1 > g.g2){ a.s++; b.n++; a.p += 3; } else if (g.g1 < g.g2){ b.s++; a.n++; b.p += 3; } else { a.u++; b.u++; a.p++; b.p++; }
    }
    const rows = Object.values(s); rows.forEach(r => r.d = r.gf - r.ga);
    const byP = {}; rows.forEach(r => (byP[r.p] ??= []).push(r));
    for (const grp of Object.values(byP)) if (grp.length > 1){
      const set = new Set(grp.map(r => r.t));
      for (const g of played) if (set.has(g.raw1) && set.has(g.raw2)){
        const a = s[g.raw1], b = s[g.raw2];
        if (g.g1 > g.g2) a.dir += 3; else if (g.g1 < g.g2) b.dir += 3; else { a.dir++; b.dir++; }
      }
    }
    const key = r => [r.p, r.dir, r.d, r.gf];
    rows.sort((x,y) => { const a = key(x), b = key(y); for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return b[i]-a[i]; return names.indexOf(x.t)-names.indexOf(y.t); });
    rows.forEach((r,i) => { const p = rows[i-1]; r.rank = p && key(p).every((v,j) => v === key(r)[j]) ? p.rank : i+1; });
    return {rows, played:played.length, total:gs.length, complete: gs.length > 0 && played.length === gs.length};
  }
  const T = {A: table('A'), B: table('B')}, byKind = {};
  games.forEach(g => { if (g.kind !== 'group') byKind[g.kind] = g; else { g.t1 = g.raw1; g.t2 = g.raw2; } });
  function resolve(name){
    let m = name.match(/^([12])\.\s*(?:gruppe|gr\.?)\s*([ab])$/i);
    if (m){ const t = T[m[2].toUpperCase()]; if (!t.complete) return null; const c = t.rows.filter(r => r.rank === +m[1]); return c.length === 1 ? c[0].t : null; }
    m = name.match(/^(sieger|verlierer)\s*(?:hf|halbfinal)\s*([12])$/i);
    if (m){ const r = result(byKind['HF'+m[2]]); return r ? (/^s/i.test(m[1]) ? r.w : r.l) : null; }
    return name || null;
  }
  for (const k of ['HF1','HF2','P3','F']){ const g = byKind[k]; if (g){ g.t1 = resolve(g.raw1); g.t2 = resolve(g.raw2); } }
  const f = result(byKind.F), p = result(byKind.P3);
  return {T, byKind, final:[f?.w, f?.l, p?.w, p?.l]};
}
function result(g){
  if (!g || !g.done || !g.t1 || !g.t2) return null;
  let w = null;
  if (g.g1 > g.g2) w = 1; else if (g.g1 < g.g2) w = 2;
  else { const p = norm(g.pen); if (p === norm(g.t1) || /^(team\s*)?1$/.test(p)) w = 1; else if (p === norm(g.t2) || /^(team\s*)?2$/.test(p)) w = 2; }
  if (!w) return null;
  return {w: w === 1 ? g.t1 : g.t2, l: w === 1 ? g.t2 : g.t1, n: w};
}
const byTime = games => [...games].sort((a,b) => toMin(a.time) - toMin(b.time) || a.nr - b.nr);
