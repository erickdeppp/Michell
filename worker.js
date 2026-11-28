// Tudo em um arquivo: tela do chat (HTML/CSS/JS) + servidor.
// Fluxo: pergunta -> pesquisa na web (Tavily, grátis) -> resposta em tempo real (Google Gemini, grátis).
const HTML = String.raw`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Assistente Michell</title>
<style>
:root{
  color-scheme:light;
  --bg:#ffffff;--bg-soft:#f4f4f6;--surface:#ffffff;--surface-hover:#ececf1;
  --user-bg:#f0f2f8;--fg:#18181b;--muted:#71717a;--line:#e4e4e7;
  --accent:#2563eb;--accent-2:#7c3aed;--accent-fg:#ffffff;
  --code-bg:#18181b;--code-fg:#f4f4f5;--shadow:0 4px 20px rgba(0,0,0,.06);
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    color-scheme:dark;
    --bg:#131314;--bg-soft:#1e1f20;--surface:#1e1f20;--surface-hover:#2a2b2d;
    --user-bg:#2b2c2f;--fg:#e3e3e3;--muted:#9aa0a6;--line:#2e3033;
    --accent:#60a5fa;--accent-2:#a78bfa;--accent-fg:#0f172a;
    --code-bg:#0b0c0e;--code-fg:#e4e4e7;--shadow:0 4px 24px rgba(0,0,0,.35);
  }
}
:root[data-theme="dark"]{
  color-scheme:dark;
  --bg:#131314;--bg-soft:#1e1f20;--surface:#1e1f20;--surface-hover:#2a2b2d;
  --user-bg:#2b2c2f;--fg:#e3e3e3;--muted:#9aa0a6;--line:#2e3033;
  --accent:#60a5fa;--accent-2:#a78bfa;--accent-fg:#0f172a;
  --code-bg:#0b0c0e;--code-fg:#e4e4e7;--shadow:0 4px 24px rgba(0,0,0,.35);
}
*{box-sizing:border-box}
html,body{height:100%;height:100dvh;margin:0;padding:0}
body{
  display:flex;flex-direction:column;background:var(--bg);color:var(--fg);
  font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);
}
header{
  display:flex;align-items:center;justify-content:space-between;
  padding:12px 18px;border-bottom:1px solid var(--line);
  background:var(--bg);position:sticky;top:0;z-index:10;
}
.brand{display:flex;align-items:center;gap:9px;font-weight:650;font-size:16px;letter-spacing:-.01em}
.logo{
  width:28px;height:28px;border-radius:9px;display:grid;place-items:center;
  background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;
}
.head-actions{display:flex;align-items:center;gap:8px}
.icon-btn{
  display:inline-flex;align-items:center;gap:6px;
  font:inherit;font-size:13px;font-weight:500;color:var(--fg);
  background:var(--bg-soft);border:1px solid var(--line);border-radius:999px;
  padding:6px 12px;cursor:pointer;transition:background .15s;
}
.icon-btn:hover{background:var(--surface-hover)}
#log{
  flex:1;overflow-y:auto;padding:20px 16px 28px;
  display:flex;flex-direction:column;gap:18px;
  width:100%;max-width:780px;margin:0 auto;scroll-behavior:smooth;
}
#welcome{
  margin:auto 0;padding:24px 8px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;
}
#welcome h1{
  margin:0;font-size:clamp(26px,5vw,34px);font-weight:700;letter-spacing:-.02em;
  background:linear-gradient(135deg,var(--accent),var(--accent-2));
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
#welcome p{margin:0;color:var(--muted);max-width:460px;font-size:15px}
.chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;width:100%;max-width:620px;margin-top:14px}
.chip{
  text-align:left;padding:12px 14px;border-radius:14px;
  background:var(--bg-soft);border:1px solid var(--line);color:var(--fg);
  font:inherit;font-size:13.5px;cursor:pointer;transition:transform .12s,background .15s;
}
.chip:hover{background:var(--surface-hover);transform:translateY(-1px)}
.row{display:flex;gap:12px;width:100%;animation:fadeIn .18s ease-out}
.row.user{justify-content:flex-end}
.row.bot{justify-content:flex-start;align-items:flex-start}
.avatar{
  width:28px;height:28px;border-radius:50%;flex:0 0 28px;margin-top:2px;
  display:grid;place-items:center;
  background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;
}
.bubble{max-width:min(82%,640px);overflow-wrap:anywhere}
.row.user .bubble{
  background:var(--user-bg);padding:10px 16px;border-radius:20px 20px 6px 20px;
  white-space:pre-wrap;
}
.row.bot .bubble{flex:1;max-width:100%;padding:2px 0}
.content{font-size:15.5px;line-height:1.65}
.content h1,.content h2,.content h3{margin:14px 0 6px;line-height:1.3;font-weight:650}
.content h1{font-size:1.25em}.content h2{font-size:1.15em}.content h3{font-size:1.05em}
.content code{
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em;
  background:var(--bg-soft);border:1px solid var(--line);padding:1px 5px;border-radius:6px;
}
.content pre{
  margin:10px 0;padding:12px 14px;border-radius:12px;overflow-x:auto;
  background:var(--code-bg);color:var(--code-fg);font-size:13.5px;line-height:1.5;
}
.content pre code{background:none;border:0;padding:0;color:inherit;font-size:inherit}
.content .li{display:flex;gap:8px;margin:3px 0}
.content .dot,.content .num{color:var(--muted);font-weight:600;flex-shrink:0}
.cite{
  display:inline-block;margin:0 2px;padding:0 5px;border-radius:999px;
  font-size:11px;font-weight:600;background:var(--bg-soft);border:1px solid var(--line);color:var(--accent);
}
.status{display:inline-flex;align-items:center;gap:8px;color:var(--muted);font-size:14px}
.dots{display:inline-flex;gap:3px}
.dots i{width:6px;height:6px;border-radius:50%;background:var(--accent);opacity:.4;animation:pulse 1.2s infinite}
.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
.act{
  font:inherit;font-size:12px;font-weight:500;color:var(--muted);
  background:transparent;border:1px solid var(--line);border-radius:999px;
  padding:4px 10px;cursor:pointer;transition:background .15s,color .15s;
}
.act:hover{background:var(--bg-soft);color:var(--fg)}
.src{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.src a{
  display:inline-flex;align-items:center;gap:5px;max-width:260px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  padding:5px 10px;border-radius:999px;font-size:12.5px;text-decoration:none;
  background:var(--bg-soft);border:1px solid var(--line);color:var(--fg);transition:background .15s;
}
.src a:hover{background:var(--surface-hover);border-color:var(--accent)}
.composer-wrap{
  width:100%;max-width:780px;margin:0 auto;padding:8px 16px 14px;background:var(--bg);
}
form{
  display:flex;align-items:flex-end;gap:6px;
  background:var(--bg-soft);border:1px solid var(--line);border-radius:26px;
  padding:8px 10px 8px 16px;box-shadow:var(--shadow);transition:border-color .15s;
}
form:focus-within{border-color:var(--accent)}
textarea{
  flex:1;resize:none;border:0;outline:none;background:transparent;
  font:inherit;font-size:15.5px;line-height:1.45;color:var(--fg);
  padding:6px 0;max-height:160px;min-height:24px;
}
textarea::placeholder{color:var(--muted)}
#micBtn{
  width:38px;height:38px;border-radius:50%;border:0;flex:0 0 38px;
  display:grid;place-items:center;cursor:pointer;
  background:transparent;color:var(--muted);transition:background .15s,color .15s;
}
#micBtn:hover:not(:disabled){background:var(--surface-hover);color:var(--fg)}
#micBtn:disabled{opacity:.35;cursor:not-allowed}
#micBtn[hidden]{display:none}
#micBtn.listening{background:#ef4444;color:#fff;animation:micPulse 1.2s infinite}
#send{
  width:38px;height:38px;border-radius:50%;border:0;flex:0 0 38px;
  display:grid;place-items:center;cursor:pointer;
  background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;
  transition:opacity .15s,transform .1s;
}
#send:hover:not(:disabled){transform:scale(1.04)}
#send:disabled{opacity:.35;cursor:not-allowed}
.foot{text-align:center;font-size:11.5px;color:var(--muted);margin-top:8px;min-height:16px}
@keyframes pulse{0%,100%{opacity:.3;transform:scale(.85)}50%{opacity:1;transform:scale(1.1)}}
@keyframes micPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.5)}50%{box-shadow:0 0 0 8px rgba(239,68,68,0)}}
@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (max-width:600px){
  header{padding:10px 14px}
  .hide-sm{display:none}
  .row.user .bubble{max-width:88%}
  .chips{grid-template-columns:1fr}
}
</style>
</head>
<body>
<header>
  <div class="brand">
    <span class="logo" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>
    </span>
    <span>Assistente Michell</span>
  </div>
  <div class="head-actions">
    <button id="themeBtn" class="icon-btn" type="button" title="Alternar tema">🌙</button>
    <button id="newBtn" class="icon-btn" type="button" title="Nova conversa">
      <span>+</span><span class="hide-sm">Nova conversa</span>
    </button>
  </div>
</header>

<div id="log">
  <div id="welcome">
    <h1>Olá! Como posso ajudar?</h1>
    <p>Sou o Assistente Michell. Pesquiso na web em tempo real e respondo com as fontes.</p>
    <div class="chips">
      <button class="chip" type="button">Quais as principais notícias do Brasil hoje?</button>
      <button class="chip" type="button">Quanto está o dólar comercial hoje?</button>
      <button class="chip" type="button">Explique o que é Inteligência Artificial de forma simples</button>
      <button class="chip" type="button">Me ajude a escrever um e-mail profissional educado</button>
    </div>
  </div>
</div>

<div class="composer-wrap">
  <form id="f">
    <textarea id="box" rows="1" placeholder="Pergunte alguma coisa…" aria-label="Pergunta"></textarea>
    <button id="micBtn" type="button" title="Digitar por voz" aria-label="Digitar por voz">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
    </button>
    <button id="send" type="submit" aria-label="Enviar" disabled>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
    </button>
  </form>
  <div class="foot" id="foot">As respostas usam IA e busca na web. Confira informações importantes.</div>
</div>

<script>
const log = document.getElementById('log');
let welcome = document.getElementById('welcome');
const box = document.getElementById('box');
const btn = document.getElementById('send');
const micBtn = document.getElementById('micBtn');
const newBtn = document.getElementById('newBtn');
const themeBtn = document.getElementById('themeBtn');
const foot = document.getElementById('foot');
const defaultFoot = foot.textContent;
const hist = [];
let busy = false;
let footTimer;

function showFoot(msg) {
  clearTimeout(footTimer);
  foot.textContent = msg;
  footTimer = setTimeout(() => { foot.textContent = defaultFoot; }, 3500);
}

// Tema claro/escuro
function applyTheme(t) {
  if (t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch {}
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  const dark = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
  themeBtn.textContent = dark ? '☀️' : '🌙';
}
try { applyTheme(localStorage.getItem('theme')); } catch { applyTheme(null); }
themeBtn.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const dark = cur === 'dark' || (!cur && window.matchMedia('(prefers-color-scheme: dark)').matches);
  applyTheme(dark ? 'light' : 'dark');
});

// Autoajuste da caixa de texto
function autoGrow() {
  box.style.height = 'auto';
  box.style.height = Math.min(box.scrollHeight, 160) + 'px';
  btn.disabled = busy || !box.value.trim();
  micBtn.disabled = busy;
}
box.addEventListener('input', autoGrow);

// Digitação por voz (Web Speech API)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let listening = false;
let baseText = '';

if (!SR) {
  micBtn.hidden = true;
} else {
  rec = new SR();
  rec.lang = 'pt-BR';
  rec.interimResults = true;
  rec.continuous = false;

  rec.onstart = () => {
    listening = true;
    baseText = box.value.trim();
    micBtn.classList.add('listening');
    micBtn.title = 'Parar gravação';
    micBtn.setAttribute('aria-label', 'Parar gravação');
    box.placeholder = 'Ouvindo… pode falar';
  };

  rec.onresult = e => {
    let txt = '';
    for (let i = 0; i < e.results.length; i++) {
      txt += e.results[i][0].transcript;
    }
    box.value = (baseText ? baseText + ' ' : '') + txt.trimStart();
    autoGrow();
  };

  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      showFoot('Permissão do microfone negada. Libere nas configurações do navegador.');
    } else if (e.error === 'no-speech') {
      showFoot('Não ouvi nenhuma fala. Tente falar mais perto do microfone.');
    } else if (e.error !== 'aborted') {
      showFoot('Não foi possível usar a voz agora (' + e.error + ').');
    }
  };

  rec.onend = () => {
    listening = false;
    micBtn.classList.remove('listening');
    micBtn.title = 'Digitar por voz';
    micBtn.setAttribute('aria-label', 'Digitar por voz');
    box.placeholder = 'Pergunte alguma coisa…';
    autoGrow();
    box.focus();
  };

  micBtn.addEventListener('click', () => {
    if (busy) return;
    if (listening) {
      try { rec.stop(); } catch {}
      return;
    }
    try {
      rec.start();
    } catch {
      showFoot('Aguarde um instante e toque no microfone novamente.');
    }
  });
}

// Markdown seguro (escapa HTML antes de formatar)
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function formatInline(s) {
  s = s.replace(/\x60([^\x60\n]+)\x60/g, '<code>$1</code>');
  s = s.replace(/\*\*([^\n]+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/\[(\d{1,2})\]/g, '<sup class="cite">$1</sup>');
  s = s.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  s = s.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  s = s.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  s = s.replace(/^(?:-|\*) (.+)$/gm, '<div class="li"><span class="dot">•</span><span>$1</span></div>');
  s = s.replace(/^(\d+)\. (.+)$/gm, '<div class="li"><span class="num">$1.</span><span>$2</span></div>');
  s = s.replace(/\n/g, '<br>');
  s = s.replace(/(<\/h[123]>|<\/div>)<br>/g, '$1');
  return s;
}
function md(text) {
  const parts = esc(text).split(/\x60\x60\x60/);
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const code = parts[i].replace(/^[a-zA-Z0-9_+-]{1,20}\n/, '');
      out += '<pre><code>' + code + '</code></pre>';
    } else {
      out += formatInline(parts[i]);
    }
  }
  return out;
}

function clearWelcome() {
  if (welcome) {
    welcome.remove();
    welcome = null;
  }
}

function addUser(text) {
  clearWelcome();
  const row = document.createElement('div');
  row.className = 'row user';
  const b = document.createElement('div');
  b.className = 'bubble';
  b.textContent = text;
  row.appendChild(b);
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}

function addBot() {
  clearWelcome();
  const row = document.createElement('div');
  row.className = 'row bot';
  const av = document.createElement('div');
  av.className = 'avatar';
  av.setAttribute('aria-hidden', 'true');
  av.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>';
  const b = document.createElement('div');
  b.className = 'bubble';
  const content = document.createElement('div');
  content.className = 'content';
  b.appendChild(content);
  row.appendChild(av);
  row.appendChild(b);
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
  return { b, content };
}

function setStatus(el, msg) {
  el.innerHTML = '<span class="status"><span class="dots"><i></i><i></i><i></i></span><span>' + esc(msg) + '</span></span>';
}

async function send(preset) {
  if (listening && rec) { try { rec.stop(); } catch {} }
  const q = (typeof preset === 'string' ? preset : box.value).trim();
  if (!q || busy) return;
  busy = true;
  box.value = '';
  autoGrow();
  addUser(q);
  hist.push({ role: 'user', content: q });
  const { b, content } = addBot();
  setStatus(content, 'Pensando…');
  let full = '';
  const srcs = new Map();

  try {
    const r = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: hist.slice(-19) })
    });
    const rd = r.body.getReader(), dec = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await rd.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split('\n\n');
      buf = parts.pop();
      for (const p of parts) {
        if (!p.startsWith('data: ')) continue;
        const o = JSON.parse(p.slice(6));
        if (o.e) { const er = new Error(o.e); er.srv = true; throw er; }
        if (o.st && !full) setStatus(content, o.st);
        if (o.t) { full += o.t; content.innerHTML = md(full); }
        if (o.s) srcs.set(o.s.url, o.s.title || o.s.url);
        log.scrollTop = log.scrollHeight;
      }
    }
    if (!full) throw new Error('vazio');
    hist.push({ role: 'assistant', content: full });

    const meta = document.createElement('div');
    meta.className = 'meta';
    const cp = document.createElement('button');
    cp.type = 'button';
    cp.className = 'act';
    cp.textContent = 'Copiar';
    cp.onclick = async () => {
      try {
        await navigator.clipboard.writeText(full);
        cp.textContent = 'Copiado ✓';
        setTimeout(() => { cp.textContent = 'Copiar'; }, 1800);
      } catch {}
    };
    meta.appendChild(cp);
    b.appendChild(meta);

    if (srcs.size) {
      const box2 = document.createElement('div');
      box2.className = 'src';
      [...srcs].slice(0, 5).forEach(([u, t]) => {
        if (!u.startsWith('https://')) return;
        const a = document.createElement('a');
        a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = '↗ ' + t;
        box2.appendChild(a);
      });
      b.appendChild(box2);
    }
  } catch (e) {
    if (full) {
      content.innerHTML = md(full);
      hist.push({ role: 'assistant', content: full });
    } else {
      content.textContent = e.srv ? e.message : 'Não consegui responder agora. Tente de novo.';
      hist.pop();
    }
  }
  busy = false;
  autoGrow();
  box.focus();
}

document.getElementById('f').addEventListener('submit', e => { e.preventDefault(); send(); });
box.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
});
document.querySelectorAll('.chip').forEach(c => {
  c.addEventListener('click', () => send(c.textContent));
});
newBtn.addEventListener('click', () => {
  if (busy) return;
  if (listening && rec) { try { rec.stop(); } catch {} }
  clearWelcome();
  hist.length = 0;
  log.querySelectorAll('.row').forEach(el => el.remove());
  box.value = '';
  autoGrow();
  box.focus();
});
</script>
</body>
</html>`;

const SYSTEM = 'Você é o Assistente Michell, um assistente útil. Responda em português do Brasil, de forma clara e direta.';

// Limite simples por IP (10 perguntas por minuto), por instância do Worker.
const hits = new Map();
function allow(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (arr.length >= 10) { hits.set(ip, arr); return false; }
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 2000) hits.clear();
  return true;
}

const enc = new TextEncoder();
const line = o => enc.encode('data: ' + JSON.stringify(o) + '\n\n');
const SSE = { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' };
const fail = msg => new Response(line({ e: msg }), { headers: SSE });

// Pesquisa na web com a Tavily (limite de 5s para não travar o chat).
async function pesquisar(query, key) {
  if (!key) return [];
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 5000);
  try {
    const r = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query.slice(0, 380), search_depth: 'basic', max_results: 5, include_answer: false }),
      signal: ac.signal
    });
    if (!r.ok) return [];
    const d = await r.json();
    return (d.results || []).filter(x => x && x.url && x.url.startsWith('https://')).slice(0, 5);
  } catch { return []; }
  finally { clearTimeout(timer); }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname !== '/chat') {
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return new Response(HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
      }
      return new Response('Não encontrado', { status: 404 });
    }
    if (req.method !== 'POST') return new Response('Método não permitido', { status: 405 });
    if (!env.GEMINI_API_KEY) return fail('Servidor sem a chave do Google (GEMINI_API_KEY).');
    if (!allow(req.headers.get('cf-connecting-ip') || '')) return fail('Muitas perguntas seguidas. Espere um minuto e tente de novo.');

    let messages;
    try {
      const raw = await req.text();
      if (raw.length > 150000) return fail('Pedido grande demais.');
      messages = JSON.parse(raw).messages;
    } catch { return fail('Pedido inválido.'); }
    const ok = m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.length > 0 && m.content.length <= (m.role === 'assistant' ? 20000 : 4000);
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20 || !messages.every(ok)) return fail('Pedido inválido.');

    const model = env.GEMINI_MODEL_NAME || 'gemini-3.5-flash-lite';
    const { readable, writable } = new TransformStream();
    const w = writable.getWriter();
    const send = o => w.write(line(o));

    ctx.waitUntil((async () => {
      try {
        const last = messages[messages.length - 1].content;
        if (env.TAVILY_API_KEY) await send({ st: 'Pesquisando na web…' });
        const results = await pesquisar(last, env.TAVILY_API_KEY);
        const hoje = new Date().toISOString().slice(0, 10);

        let sistema = SYSTEM + ' Hoje é ' + hoje + '.';
        if (results.length) {
          sistema += ' Use os resultados da pesquisa na web abaixo para responder com informação atual e correta. Cite as fontes no texto usando [1], [2] etc. Se os resultados não responderem à pergunta, diga isso e responda com o que você sabe.\n\nRESULTADOS DA PESQUISA:\n' +
            results.map((x, i) => '[' + (i + 1) + '] ' + (x.title || x.url) + ' (' + x.url + ')\n' + String(x.content || '').slice(0, 1200)).join('\n\n');
        } else {
          sistema += ' A pesquisa na web não está disponível agora. Se a pergunta depender de informação atual, avise que a resposta pode estar desatualizada.';
        }

        await send({ st: 'Escrevendo resposta…' });

        const modelos = [...new Set([model, 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-4-hydrogen'])];
        const contents = messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));

        let r;
        let lastErr = '';
        for (let i = 0; i < modelos.length; i++) {
          const m = modelos[i];
          const bodyObj = {
            systemInstruction: { parts: [{ text: sistema }] },
            contents
          };
          if (m.startsWith('gemini-3') || m.startsWith('gemini-4')) {
            const level = (m.includes('flash-lite') || m.includes('3.6-flash')) ? 'minimal' : 'low';
            bodyObj.generationConfig = { thinkingConfig: { thinkingLevel: level } };
          }
          const ac = new AbortController();
          const timer = setTimeout(() => ac.abort(), 10000);
          try {
            r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':streamGenerateContent?alt=sse', {
              method: 'POST',
              headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'content-type': 'application/json' },
              body: JSON.stringify(bodyObj),
              signal: ac.signal
            });
          } catch (err) {
            clearTimeout(timer);
            r = null;
            lastErr = err && err.name === 'AbortError' ? 'Tempo esgotado na resposta da IA.' : 'Falha de conexão com a IA.';
            if (i < modelos.length - 1) continue;
            break;
          }
          clearTimeout(timer);
          if (r.ok) break;
          if (i < modelos.length - 1 && (r.status === 503 || r.status === 429 || r.status === 404)) {
            try { await r.body?.cancel(); } catch {}
            continue;
          }
          break;
        }

        if (!r) {
          await send({ e: lastErr || 'Não foi possível conectar à IA.' });
          return;
        }
        if (!r.ok) {
          let det = '';
          try { det = (JSON.parse(await r.text()).error || {}).message || ''; } catch {}
          const msg = r.status === 429 ? 'O limite gratuito da IA acabou por agora. Tente de novo mais tarde.'
            : 'Erro da IA (' + r.status + ')' + (det ? ': ' + det.slice(0, 160) : '');
          await send({ e: msg });
          return;
        }
        const reader = r.body.getReader(), dec = new TextDecoder();
        let buf = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n'); buf = lines.pop();
          for (const l of lines) {
            if (!l.startsWith('data: ')) continue;
            let ev; try { ev = JSON.parse(l.slice(6)); } catch { continue; }
            const c = ev.candidates && ev.candidates[0];
            if (!c) continue;
            for (const p of (c.content && c.content.parts) || []) if (p.text && !p.thought) await send({ t: p.text });
          }
        }
        for (const x of results) await send({ s: { url: x.url, title: x.title || x.url } });
      } catch { try { await send({ e: 'Falha de conexão' }); } catch {} }
      finally { try { await w.close(); } catch {} }
    })());

    return new Response(readable, { headers: SSE });
  }
};
