// ── RIVAL CIRCUIT PWA ── app.js

let gameData = null;
let deferredInstallPrompt = null;

// ── PWA INSTALL ──
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById('installBtn').classList.add('visible');
});

document.getElementById('installBtn').addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  if (outcome === 'accepted') showToast('✓ RIVAL CIRCUIT installed!');
  deferredInstallPrompt = null;
  document.getElementById('installBtn').classList.remove('visible');
});

// ── SERVICE WORKER ──
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('[RC] Service worker registered.'))
      .catch(err => console.warn('[RC] SW error:', err));
  });
}

// ── LOAD DATA & BOOT ──
async function init() {
  try {
    // Try PHP API first, fallback to local JSON
    let res = await fetch('./php/api.php?action=gamedata').catch(() => null);
    if (!res || !res.ok) res = await fetch('./data/gamedata.json');
    gameData = await res.json();
  } catch (e) {
    console.warn('[RC] Fallback data load failed:', e);
    gameData = {};
  }
  buildSidebar();
  router();
  buildCover();
  window.addEventListener('hashchange', router);
}

// ── ROUTER ──
function router() {
  const hash = window.location.hash.replace('#', '') || 'home';
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const pageEl = document.getElementById('page-' + hash);
  const navEl = document.querySelector(`.nav-item[data-page="${hash}"]`);

  if (pageEl) {
    pageEl.classList.add('active');
    if (navEl) navEl.classList.add('active');
    buildPage(hash);
  } else {
    document.getElementById('page-home').classList.add('active');
    document.querySelector('.nav-item[data-page="home"]')?.classList.add('active');
  }

  // close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo(0, 0);
}

// ── NAVIGATION ──
const PAGES = [
  { id: 'home',         icon: '◈', label: 'COVER',          num: '00' },
  { id: 'overview',     icon: '◎', label: 'OVERVIEW',       num: '01' },
  { id: 'loop',         icon: '⟳', label: 'GAMEPLAY LOOP',  num: '02' },
  { id: 'characters',   icon: '◉', label: 'CHARACTERS',     num: '03' },
  { id: 'modes',        icon: '▦', label: 'GAME MODES',     num: '04' },
  { id: 'systems',      icon: '⊛', label: 'SYSTEMS',        num: '05' },
  { id: 'controls',     icon: '◻', label: 'CONTROLS',       num: '06' },
  { id: 'uiconcept',    icon: '▣', label: 'UI CONCEPT',     num: '07' },
  { id: 'tech',         icon: '◈', label: 'TECH STACK',     num: '08' },
  { id: 'monetization', icon: '◇', label: 'MONETIZATION',   num: '09' },
];

function buildSidebar() {
  const sb = document.getElementById('sidebar');
  let html = `<div class="sidebar-section"><div class="sidebar-label">Navigation</div>`;
  PAGES.forEach(p => {
    html += `<div class="nav-item" data-page="${p.id}" onclick="navigate('${p.id}')">
      <span class="nav-icon">${p.icon}</span>
      <span>${p.label}</span>
      <span class="nav-num">${p.num}</span>
    </div>`;
  });
  html += `</div>`;
  sb.innerHTML = html;
}

function navigate(id) {
  window.location.hash = id;
}

// ── MOBILE MENU ──
document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ── PAGE BUILDERS ──
function buildPage(id) {
  if (!gameData) return;
  const fn = {
    home: buildCover,
    overview: buildOverview,
    loop: buildLoop,
    characters: buildCharacters,
    modes: buildModes,
    systems: buildSystems,
    controls: buildControls,
    uiconcept: buildUIconcept,
    tech: buildTech,
    monetization: buildMonetization,
  };
  if (fn[id]) fn[id]();
}

function buildCover() {
  const g = gameData.game || {};
  const d = document.getElementById('cover-inner');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  d.innerHTML = `
    <div class="cover-badge">ANDROID GAME — CONCEPT PROPOSAL v1.0</div>
    <div class="cover-title">RIVAL<br><span class="y">CIRCUIT</span></div>
    <span class="cover-divider"></span>
    <div class="cover-sub">${g.subtitle || ''}</div>
    <p class="cover-tagline">${g.tagline || ''}</p>
    <div class="cover-pills">
      <span class="pill py">${g.genre?.[0] || 'Fighting'}</span>
      <span class="pill pt">${g.genre?.[1] || 'Strategy'}</span>
      <span class="pill pp">${g.genre?.[2] || 'Racing'}</span>
      <span class="pill po">${g.platform || 'Android'}</span>
      <span class="pill pr">${g.players || '2 Players'}</span>
      <span class="pill pg">${g.monetization || 'Free-to-Play'}</span>
    </div>
    <div class="cover-cta">
      <button class="btn-primary" onclick="navigate('overview')">VIEW PROPOSAL</button>
      <button class="btn-ghost" onclick="navigate('characters')">MEET FIGHTERS</button>
    </div>
    <div class="cover-version">${g.version || 'v1.0'} — ${g.engine || 'Unity 2022 LTS'}</div>`;
}

function sectionHtml(num, title, accent) {
  return `<div class="section-head">
    <span class="section-num">[${num}]</span>
    <h1 class="section-title">${title}${accent ? ` <span class="acc">${accent}</span>` : ''}</h1>
  </div>`;
}

function buildOverview() {
  const d = document.getElementById('page-overview-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const o = gameData.overview || {};
  const g = gameData.game || {};
  d.innerHTML = `
    ${sectionHtml('01', 'GAME', 'OVERVIEW')}
    <div class="hbox"><p>${o.concept || ''}</p></div>
    <div class="grid-2">
      <div class="card"><div class="card-title ct">TITLE</div><p>${g.title || ''}</p></div>
      <div class="card"><div class="card-title ct">GENRE</div><p>${(g.genre||[]).join(' + ')}</p></div>
      <div class="card"><div class="card-title ct">PLATFORM</div><p>${g.platform || ''}</p></div>
      <div class="card"><div class="card-title ct">PLAYERS</div><p>${g.players || ''}</p></div>
      <div class="card"><div class="card-title ct">ENGINE</div><p>${g.engine || ''}</p></div>
      <div class="card"><div class="card-title ct">TARGET AUDIENCE</div><p>${g.target || ''}</p></div>
    </div>`;
}

function buildLoop() {
  const d = document.getElementById('page-loop-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const steps = gameData.overview?.loop || [];
  const loopLabels = ['FIGHTER SELECT','STRATEGY PHASE','RACE PHASE','CLASH ZONE','POST-LAP','MATCH END'];
  let html = sectionHtml('02', 'GAMEPLAY', 'LOOP');
  html += `<div class="hbox"><p>Each match runs in a repeating 3-phase cycle. Mastering all three phases is the difference between a good player and a champion.</p></div>`;
  steps.forEach((step, i) => {
    html += `<div class="loop-step">
      <div class="loop-num">0${i+1}</div>
      <div class="loop-content">
        <div class="loop-title">${loopLabels[i] || ''}</div>
        <div class="loop-desc">${step}</div>
      </div>
    </div>`;
  });
  d.innerHTML = html;
}

function buildCharacters() {
  const d = document.getElementById('page-characters-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const chars = gameData.characters || [];
  let html = sectionHtml('03', 'FIGHTER', 'ROSTER');
  html += `<div class="hbox"><p>5 unique fighters — each with distinct mechanics, stat distributions, and ability sets. No two characters play the same way. VEX is a hidden character, unlockable through Tournament Mode.</p></div>`;

  chars.forEach(c => {
    const statKeys = ['speed','strength','defense','strategy','stamina'];
    const statsHtml = statKeys.map(k => `
      <div class="stat-row">
        <span class="stat-label">${k.toUpperCase()}</span>
        <div class="stat-bar"><div class="stat-fill" style="width:${(c.stats[k]||0)*10}%;background:${c.color}"></div></div>
        <span class="stat-val">${c.stats[k]||0}</span>
      </div>`).join('');

    const abilitiesHtml = (c.abilities||[]).map(a => `
      <div class="ability">
        <div class="ability-top">
          <span class="ability-name">${a.name}</span>
          <span class="ability-type type-${a.type.toLowerCase()}">${a.type}</span>
          ${a.cost ? `<span class="ability-cost">${a.cost}</span>` : ''}
        </div>
        <div class="ability-desc">${a.desc}</div>
      </div>`).join('');

    html += `<div class="char-card" style="margin-bottom:20px;">
      <div class="char-header">
        <div class="char-color-bar" style="background:${c.color}"></div>
        <div class="char-name" style="color:${c.color}">${c.name}</div>
        <div class="char-title">${c.title}</div>
        <div class="char-origin">${c.origin}</div>
        <span class="char-archetype" style="background:${c.color}22;color:${c.color};border:1px solid ${c.color}44">${c.archetype}</span>
      </div>
      <div class="char-body">
        <p class="char-bio">${c.bio}</p>
        <div class="ability-label">BASE STATS</div>
        ${statsHtml}
        <div class="abilities">
          <div class="ability-label" style="margin-top:16px;">ABILITIES</div>
          ${abilitiesHtml}
        </div>
        <div style="margin-top:14px;">
          <div class="ability-label">STRENGTHS</div>
          ${(c.strengths||[]).map(s=>`<div style="font-size:13px;color:rgba(240,238,234,0.65);padding:3px 0;border-bottom:1px solid rgba(42,42,58,0.4);">+ ${s}</div>`).join('')}
        </div>
        <div style="margin-top:14px;">
          <div class="ability-label">WEAKNESSES</div>
          ${(c.weaknesses||[]).map(s=>`<div style="font-size:13px;color:rgba(255,45,85,0.7);padding:3px 0;border-bottom:1px solid rgba(42,42,58,0.4);">− ${s}</div>`).join('')}
        </div>
      </div>
    </div>`;
  });
  d.innerHTML = html;
}

function buildModes() {
  const d = document.getElementById('page-modes-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const modes = gameData.modes || [];
  let html = sectionHtml('04', 'GAME', 'MODES');
  html += `<div class="grid-2">`;
  modes.forEach(m => {
    html += `<div class="mode-card">
      <div class="mode-header"><div class="mode-name">${m.name}</div></div>
      <div class="mode-body">
        <p>${m.desc}</p>
        <ul class="mode-features">${(m.features||[]).map(f=>`<li>${f}</li>`).join('')}</ul>
      </div>
    </div>`;
  });
  html += `</div>`;
  d.innerHTML = html;
}

function buildSystems() {
  const d = document.getElementById('page-systems-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const sys = gameData.systems || [];
  let html = sectionHtml('05', 'GAME', 'SYSTEMS');
  sys.forEach(s => {
    html += `<div class="sys-card">
      <div class="sys-name">${s.name}</div>
      <div class="sys-desc">${s.desc}</div>
    </div>`;
  });
  d.innerHTML = html;
}

function buildControls() {
  const d = document.getElementById('page-controls-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const ctrl = gameData.controls || {};
  const phases = [
    { key: 'race', label: 'RACE PHASE', color: 'var(--orange)' },
    { key: 'strategy', label: 'STRATEGY PHASE', color: 'var(--teal)' },
    { key: 'clash', label: 'CLASH PHASE', color: 'var(--red)' },
  ];
  let html = sectionHtml('06', 'CONTROL', 'SCHEME');
  html += `<div class="hbox"><p>Designed for mobile-first play. All inputs use intuitive touch gestures — no virtual D-pads required. Two control layouts available: one-device split-screen, or per-device (Bluetooth/WiFi).</p></div>`;
  phases.forEach(ph => {
    const rows = ctrl[ph.key] || [];
    html += `<div class="ctrl-section">
      <div class="ctrl-label" style="color:${ph.color}">${ph.label}</div>
      ${rows.map(r=>`<div class="ctrl-row">
        <span class="ctrl-key" style="color:${ph.color};background:${ph.color}11;border-color:${ph.color}33">${r.input}</span>
        <span class="ctrl-action">${r.action}</span>
      </div>`).join('')}
    </div>`;
  });
  d.innerHTML = html;
}

function buildUIconcept() {
  const d = document.getElementById('page-uiconcept-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  d.innerHTML = `
    ${sectionHtml('07', 'UI / UX', 'CONCEPT')}
    <div class="hbox">
      <p>Manga-realism hybrid visual style. Dark high-contrast UI with sharp anime-influenced typography. The HUD is minimal during racing and expands during strategy and clash phases. Every UI state is designed around one-thumb reachability.</p>
    </div>
    <div class="grid-2" style="margin-bottom:24px;">
      <div class="card">
        <div class="card-title ct">VISUAL STYLE</div>
        <ul>
          <li>Dark, neon-accented UI panels</li>
          <li>Manga ink-line character art with cel shading</li>
          <li>Realistic track environments with anime FX overlays</li>
          <li>High-contrast readable HUD at all screen sizes</li>
        </ul>
      </div>
      <div class="card">
        <div class="card-title ct-t">ANIMATION PRINCIPLES</div>
        <ul>
          <li>60fps target, no dropped frames on mid-range hardware</li>
          <li>Speed blur / motion lines during race phase</li>
          <li>Hit-stop flash on CLASH impacts</li>
          <li>Card placement drag-and-drop with satisfying snap</li>
        </ul>
      </div>
    </div>
    <div class="mockup-wrapper">
      <div class="mockup-label">STRATEGY PHASE — SCREEN MOCKUP</div>
      <div style="display:flex;justify-content:center;">
        <div class="phone-frame">
          <div class="phone-status">
            <span>9:41</span><span>●●●</span>
          </div>
          <div class="phone-screen" style="background:#0d0d16;">
            <div class="game-hud">
              <div class="hud-p1">
                <div class="hud-player">P1 · KAITO</div>
                <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:72%;background:#f5d000;"></div></div>
              </div>
              <div class="hud-center">LAP<br>2/5</div>
              <div class="hud-p2">
                <div class="hud-player" style="text-align:right">SENNA · P2</div>
                <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:58%;background:#00e5c8;"></div></div>
              </div>
            </div>
            <div class="circuit-mini">
              <svg class="circuit-svg" viewBox="0 0 200 130">
                <ellipse cx="100" cy="65" rx="80" ry="48" fill="none" stroke="rgba(245,208,0,0.2)" stroke-width="12"/>
                <ellipse cx="100" cy="65" rx="80" ry="48" fill="none" stroke="rgba(245,208,0,0.06)" stroke-width="2"/>
                <!-- P1 car -->
                <circle cx="58" cy="33" r="5" fill="#f5d000"/>
                <text x="58" y="22" text-anchor="middle" font-size="7" fill="#f5d000" font-family="monospace">P1</text>
                <!-- P2 car -->
                <circle cx="142" cy="97" r="5" fill="#00e5c8"/>
                <text x="142" y="110" text-anchor="middle" font-size="7" fill="#00e5c8" font-family="monospace">P2</text>
                <!-- Trap card on track -->
                <rect x="94" y="14" width="12" height="12" rx="2" fill="rgba(255,45,85,0.6)" stroke="#ff2d55" stroke-width="0.5"/>
                <text x="100" y="23" text-anchor="middle" font-size="8" fill="#fff">⚡</text>
                <!-- Boost -->
                <rect x="155" y="58" width="12" height="12" rx="2" fill="rgba(0,229,200,0.4)" stroke="#00e5c8" stroke-width="0.5"/>
                <text x="161" y="67" text-anchor="middle" font-size="8" fill="#fff">↑</text>
              </svg>
            </div>
            <div class="phase-indicator">⬡ STRATEGY PHASE — 18s REMAINING</div>
            <div class="timer-bar"><div class="timer-fill" style="animation-duration:18s;"></div></div>
            <div class="card-hand" style="margin-top:10px;">
              <div class="hand-card selected"><span class="hc-icon">⚡</span>TRAP</div>
              <div class="hand-card"><span class="hc-icon">↑</span>BOOST</div>
              <div class="hand-card"><span class="hc-icon">⤵</span>REROUTE</div>
              <div class="hand-card" style="opacity:0.35;cursor:default"><span class="hc-icon">—</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-title ct-p">FONT SYSTEM</div>
        <ul>
          <li><strong>Display:</strong> Bebas Neue — headers, score, names</li>
          <li><strong>Body:</strong> Rajdhani — stats, descriptions, menus</li>
          <li><strong>Mono:</strong> Share Tech Mono — HUD data, timers, codes</li>
        </ul>
      </div>
      <div class="card">
        <div class="card-title ct-o">COLOR SYSTEM</div>
        <ul>
          <li>Primary: #f5d000 Yellow — UI highlights</li>
          <li>Secondary: #00e5c8 Teal — P2 / info states</li>
          <li>Danger: #ff2d55 Red — damage, traps</li>
          <li>Background: #0a0a0f — near-black base</li>
        </ul>
      </div>
    </div>`;
}

function buildTech() {
  const d = document.getElementById('page-tech-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const t = gameData.tech || {};
  const items = [
    { key: 'ENGINE', val: t.engine },
    { key: 'LANGUAGE', val: t.language },
    { key: 'NETWORKING', val: t.networking },
    { key: 'BACKEND', val: t.backend },
    { key: 'WEB LAYER', val: t.frontend },
    { key: 'LOCAL STORAGE', val: t.storage },
    { key: 'BUILD TARGET', val: t.build },
    { key: 'INSTALL SIZE', val: t.size },
    { key: 'PERFORMANCE', val: t.performance },
    { key: 'OFFLINE MODE', val: t.offline },
  ];
  let html = sectionHtml('08', 'TECH', 'STACK');
  html += `<div class="hbox"><p>Built on Unity 2022 LTS for cross-device consistency. The companion leaderboard and replay viewer are PHP + MySQL web apps, accessible via browser or embedded WebView. All core gameplay is fully offline — network features are additive.</p></div>
  <div class="card">`;
  items.forEach(i => {
    html += `<div class="tech-item">
      <span class="tech-key">${i.key}</span>
      <span class="tech-val">${i.val || '—'}</span>
    </div>`;
  });
  html += `</div>`;
  d.innerHTML = html;
}

function buildMonetization() {
  const d = document.getElementById('page-monetization-content');
  if (!d || d.dataset.built) return;
  d.dataset.built = '1';
  const m = gameData.monetization || {};
  let html = sectionHtml('09', 'MONETIZATION', 'MODEL');
  html += `<div class="hbox"><p><strong>${m.model || ''}.</strong> ${m.earnable || ''}</p></div>`;
  html += `<div class="card" style="margin-bottom:24px;"><div class="card-title ct">PRINCIPLES</div><ul>${(m.principles||[]).map(p=>`<li>${p}</li>`).join('')}</ul></div>`;
  html += `<div class="ability-label" style="margin-bottom:14px;font-family:var(--font-m);font-size:11px;color:var(--muted2);letter-spacing:0.15em;text-transform:uppercase;">COSMETIC ITEMS (OPTIONAL)</div>`;
  (m.items||[]).forEach(item => {
    html += `<div class="mono-item">
      <div>
        <div class="mono-name">${item.name}</div>
        <div class="mono-desc">${item.desc}</div>
      </div>
      <span class="mono-price">${item.price}</span>
    </div>`;
  });
  d.innerHTML = html;
}

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerHTML = `<span class="toast-icon">✓</span>${msg}`;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', init);
