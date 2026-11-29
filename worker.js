// Tudo em um arquivo: Assistente Michell (Interpretador de Nicho + Busca Turbinada + Ferramentas + Voz + Canvas + Histórico local).
const HTML = String.raw`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Assistente Michell</title>
<style>
:root{
  color-scheme:light;
  --bg:#ffffff;--bg-soft:#f4f4f6;--side:#f9f9fb;--surface:#ffffff;--surface-hover:#ececf1;
  --user-bg:#f0f2f8;--fg:#18181b;--muted:#71717a;--line:#e4e4e7;
  --accent:#2563eb;--accent-2:#7c3aed;--accent-fg:#ffffff;
  --code-bg:#18181b;--code-fg:#f4f4f5;--shadow:0 8px 28px rgba(0,0,0,.09);
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    color-scheme:dark;
    --bg:#131314;--bg-soft:#1e1f20;--side:#18191b;--surface:#1e1f20;--surface-hover:#2a2b2d;
    --user-bg:#2b2c2f;--fg:#e3e3e3;--muted:#9aa0a6;--line:#2e3033;
    --accent:#60a5fa;--accent-2:#a78bfa;--accent-fg:#0f172a;
    --code-bg:#0b0c0e;--code-fg:#e4e4e7;--shadow:0 8px 30px rgba(0,0,0,.45);
  }
}
:root[data-theme="dark"]{
  color-scheme:dark;
  --bg:#131314;--bg-soft:#1e1f20;--side:#18191b;--surface:#1e1f20;--surface-hover:#2a2b2d;
  --user-bg:#2b2c2f;--fg:#e3e3e3;--muted:#9aa0a6;--line:#2e3033;
  --accent:#60a5fa;--accent-2:#a78bfa;--accent-fg:#0f172a;
  --code-bg:#0b0c0e;--code-fg:#e4e4e7;--shadow:0 8px 30px rgba(0,0,0,.45);
}
*{box-sizing:border-box}
html,body{height:100%;height:100dvh;margin:0;padding:0}
body{
  display:flex;background:var(--bg);color:var(--fg);overflow:hidden;
  font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);
}
#sidebar{
  width:274px;flex:0 0 274px;background:var(--side);border-right:1px solid var(--line);
  display:flex;flex-direction:column;height:100%;transition:margin-left .2s ease;z-index:40;
}
body.side-closed #sidebar{margin-left:-274px}
.side-top{padding:12px;display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line)}
.new-chat-btn{
  flex:1;display:flex;align-items:center;justify-content:center;gap:8px;
  padding:9px 12px;border-radius:12px;border:1px solid var(--line);
  background:var(--surface);color:var(--fg);font:inherit;font-size:13.5px;font-weight:600;
  cursor:pointer;transition:background .15s;
}
.new-chat-btn:hover{background:var(--surface-hover)}
.side-close{
  display:none;width:36px;height:36px;border-radius:10px;border:1px solid var(--line);
  background:var(--surface);color:var(--fg);cursor:pointer;font-size:16px;
}
.side-title{padding:12px 14px 4px;font-size:11.5px;font-weight:650;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
#chatList{flex:1;overflow-y:auto;padding:6px 8px;display:flex;flex-direction:column;gap:2px}
.citem{
  display:flex;align-items:center;gap:6px;border-radius:10px;padding:2px 4px 2px 10px;
  cursor:pointer;transition:background .12s;
}
.citem:hover,.citem.active{background:var(--surface-hover)}
.citem-title{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;padding:7px 0}
.cdel{
  opacity:0;border:0;background:none;color:var(--muted);cursor:pointer;
  padding:5px 7px;border-radius:8px;font-size:13px;transition:opacity .12s,color .12s;
}
.citem:hover .cdel,.citem.active .cdel{opacity:1}
.cdel:hover{color:#ef4444;background:rgba(239,68,68,.1)}
.side-empty{padding:18px 14px;font-size:13px;color:var(--muted);text-align:center;line-height:1.5}
.side-foot{padding:10px 14px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted);text-align:center}
#backdrop{display:none;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:35}
#main{flex:1;min-width:0;display:flex;flex-direction:column;height:100%}
header{
  display:flex;align-items:center;justify-content:space-between;
  padding:12px 16px;border-bottom:1px solid var(--line);background:var(--bg);z-index:10;
}
.head-left{display:flex;align-items:center;gap:10px}
.menu-btn{
  width:34px;height:34px;border-radius:10px;border:1px solid var(--line);
  background:var(--bg-soft);color:var(--fg);cursor:pointer;display:grid;place-items:center;font-size:16px;
}
.menu-btn:hover{background:var(--surface-hover)}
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
#welcome p{margin:0;color:var(--muted);max-width:470px;font-size:15px}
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
  white-space:pre-wrap;display:flex;flex-direction:column;gap:8px;
}
.u-img{max-width:240px;max-height:220px;border-radius:12px;object-fit:cover;border:1px solid var(--line)}
.u-file{
  display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;
  background:var(--surface);border:1px solid var(--line);font-size:12.5px;color:var(--fg);
}
.row.bot .bubble{flex:1;max-width:100%;padding:2px 0}
.content{font-size:15.5px;line-height:1.65}
.content h1,.content h2,.content h3{margin:14px 0 6px;line-height:1.3;font-weight:650}
.content h1{font-size:1.25em}.content h2{font-size:1.15em}.content h3{font-size:1.05em}
.content code{
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em;
  background:var(--bg-soft);border:1px solid var(--line);padding:1px 5px;border-radius:6px;
}
.codewrap{
  margin:10px 0;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:var(--code-bg);color:var(--code-fg);
}
.codebar{
  display:flex;align-items:center;justify-content:space-between;
  padding:6px 12px;background:rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.08);
  font-size:12px;color:#a1a1aa;
}
.codeacts{display:flex;gap:6px}
.cbtn{
  font:inherit;font-size:11.5px;color:#e4e4e7;background:rgba(255,255,255,.08);
  border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:3px 8px;cursor:pointer;
}
.cbtn:hover{background:rgba(255,255,255,.16)}
.codewrap pre{margin:0;padding:12px 14px;overflow-x:auto;font-size:13.5px;line-height:1.5}
.codewrap pre code{background:none;border:0;padding:0;color:inherit;font-size:inherit}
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
  width:100%;max-width:780px;margin:0 auto;padding:6px 16px 14px;background:var(--bg);position:relative;
}
.active-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.active-bar:empty{display:none}
.pill{
  display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;
  font-size:12px;font-weight:500;background:var(--bg-soft);border:1px solid var(--line);color:var(--fg);
}
.pill.mode{border-color:var(--accent);color:var(--accent)}
.pill img{width:20px;height:20px;border-radius:4px;object-fit:cover}
.pill button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:14px;line-height:1;padding:0 2px}
.pill button:hover{color:var(--fg)}
#toolsMenu{
  position:absolute;bottom:calc(100% + 4px);left:16px;z-index:30;
  width:270px;background:var(--surface);border:1px solid var(--line);
  border-radius:16px;padding:6px;box-shadow:var(--shadow);
}
#toolsMenu[hidden]{display:none}
.titem{
  width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:9px 10px;border:0;border-radius:10px;background:transparent;color:var(--fg);
  font:inherit;font-size:13.5px;text-align:left;cursor:pointer;
}
.titem:hover{background:var(--surface-hover)}
.titem small{display:block;font-size:11.5px;color:var(--muted)}
.tsep{height:1px;background:var(--line);margin:4px 6px}
.badge{
  font-size:11px;font-weight:600;padding:2px 7px;border-radius:999px;
  background:var(--bg-soft);border:1px solid var(--line);color:var(--muted);
}
.badge.on{background:var(--accent);border-color:var(--accent);color:var(--accent-fg)}
form{
  display:flex;align-items:flex-end;gap:6px;
  background:var(--bg-soft);border:1px solid var(--line);border-radius:26px;
  padding:8px 10px;box-shadow:var(--shadow);transition:border-color .15s;
}
form:focus-within{border-color:var(--accent)}
textarea{
  flex:1;resize:none;border:0;outline:none;background:transparent;
  font:inherit;font-size:15.5px;line-height:1.45;color:var(--fg);
  padding:6px 4px;max-height:160px;min-height:24px;
}
textarea::placeholder{color:var(--muted)}
.cround{
  width:38px;height:38px;border-radius:50%;border:0;flex:0 0 38px;
  display:grid;place-items:center;cursor:pointer;
  background:transparent;color:var(--muted);transition:background .15s,color .15s,transform .1s;
}
.cround:hover:not(:disabled){background:var(--surface-hover);color:var(--fg)}
.cround:disabled{opacity:.35;cursor:not-allowed}
#micBtn[hidden]{display:none}
#micBtn.listening{background:#ef4444;color:#fff;animation:micPulse 1.2s infinite}
#send{background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff}
#send:hover:not(:disabled){transform:scale(1.04);color:#fff}
.foot{text-align:center;font-size:11.5px;color:var(--muted);margin-top:8px;min-height:16px}
.modal{
  position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.55);
  display:flex;align-items:center;justify-content:center;padding:16px;
}
.modal[hidden]{display:none}
.cwin{
  width:min(960px,100%);height:min(82vh,720px);background:var(--surface);
  border:1px solid var(--line);border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:var(--shadow);
}
.chead{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:12px 16px;border-bottom:1px solid var(--line);font-weight:650;font-size:14.5px;
}
.cbody{flex:1;position:relative;background:#fff}
#canvasFrame{width:100%;height:100%;border:0;display:block;background:#fff}
#canvasCode{
  width:100%;height:100%;margin:0;padding:14px;overflow:auto;background:var(--code-bg);color:var(--code-fg);
  font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
#canvasCode[hidden]{display:none}
@keyframes pulse{0%,100%{opacity:.3;transform:scale(.85)}50%{opacity:1;transform:scale(1.1)}}
@keyframes micPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.5)}50%{box-shadow:0 0 0 8px rgba(239,68,68,0)}}
@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (max-width:768px){
  #sidebar{position:fixed;left:0;top:0;bottom:0;margin-left:0;transform:translateX(-100%);transition:transform .2s ease}
  body.side-open #sidebar{transform:translateX(0)}
  body.side-open #backdrop{display:block}
  body.side-closed #sidebar{margin-left:0}
  .side-close{display:grid;place-items:center}
  header{padding:10px 14px}
  .hide-sm{display:none}
  .row.user .bubble{max-width:88%}
  .chips{grid-template-columns:1fr}
  .cdel{opacity:1}
}
</style>
</head>
<body>
<div id="backdrop"></div>
<aside id="sidebar">
  <div class="side-top">
    <button id="newBtnSide" class="new-chat-btn" type="button">+ Nova conversa</button>
    <button id="sideClose" class="side-close" type="button" aria-label="Fechar menu">✕</button>
  </div>
  <div class="side-title">Histórico</div>
  <div id="chatList"></div>
  <div class="side-foot">Histórico salvo neste navegador</div>
</aside>

<div id="main">
  <header>
    <div class="head-left">
      <button id="menuBtn" class="menu-btn" type="button" title="Histórico" aria-label="Histórico">☰</button>
      <div class="brand">
        <span class="logo" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>
        </span>
        <span>Assistente Michell</span>
      </div>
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
      <p>Sou o Assistente Michell. Pesquiso placares, comparo lojas, analiso fotos e PDFs e respondo direto ao ponto.</p>
      <div class="chips">
        <button class="chip" type="button">Resultados dos jogos de hoje</button>
        <button class="chip" type="button">Quero comprar um celular bom e não sei qual loja escolher</button>
        <button class="chip" type="button">Quais as principais notícias do Brasil hoje?</button>
        <button class="chip" type="button">Crie um jogo da cobrinha simples em HTML</button>
      </div>
    </div>
  </div>

  <div class="composer-wrap">
    <div class="active-bar" id="activeBar"></div>

    <div id="toolsMenu" hidden>
      <button class="titem" type="button" id="actCam">
        <span>📷 Tirar foto (Câmera)<small>Analisar objeto, texto ou exercício</small></span>
      </button>
      <button class="titem" type="button" id="actImg">
        <span>🖼️ Enviar foto ou print<small>Ou cole com Ctrl+V na caixa</small></span>
      </button>
      <button class="titem" type="button" id="actDoc">
        <span>📎 Anexar PDF ou arquivo<small>PDF até 1,5 MB, TXT, CSV, código</small></span>
      </button>
      <div class="tsep"></div>
      <button class="titem" type="button" id="togWeb">
        <span>🌐 Busca na Web<small>Pesquisar fontes atualizadas</small></span>
        <span class="badge on" id="bWeb">ON</span>
      </button>
      <button class="titem" type="button" id="togDeepSearch">
        <span>🔬 Pesquisa Aprofundada<small>Relatório completo com várias fontes</small></span>
        <span class="badge" id="bDeepS">OFF</span>
      </button>
      <button class="titem" type="button" id="togThink">
        <span>🧠 Raciocínio Profundo<small>Mais inteligência para tarefas difíceis</small></span>
        <span class="badge" id="bThink">OFF</span>
      </button>
    </div>

    <input id="camIn" type="file" accept="image/*" capture="environment" hidden>
    <input id="imgIn" type="file" accept="image/*" hidden>
    <input id="docIn" type="file" accept=".pdf,.txt,.md,.csv,.json,.js,.ts,.py,.html,.css,.xml,.sql,.log,application/pdf,text/*" hidden>

    <form id="f">
      <button id="plusBtn" class="cround" type="button" title="Ferramentas e anexos" aria-label="Ferramentas e anexos">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
      </button>
      <textarea id="box" rows="1" placeholder="Pergunte algo, cole um print ou use o +…" aria-label="Pergunta"></textarea>
      <button id="micBtn" class="cround" type="button" title="Digitar por voz" aria-label="Digitar por voz">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
      </button>
      <button id="send" class="cround" type="submit" aria-label="Enviar" disabled>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
      </button>
    </form>
    <div class="foot" id="foot">As respostas usam IA e busca na web. Confira informações importantes.</div>
  </div>
</div>

<div id="canvasModal" class="modal" hidden>
  <div class="cwin">
    <div class="chead">
      <span>Prévia interativa (Canvas)</span>
      <div class="head-actions">
        <button class="icon-btn" type="button" id="cTabView">Prévia</button>
        <button class="icon-btn" type="button" id="cTabCode">Código</button>
        <button class="icon-btn" type="button" id="cCopy">Copiar</button>
        <button class="icon-btn" type="button" id="cClose">✕</button>
      </div>
    </div>
    <div class="cbody">
      <iframe id="canvasFrame" sandbox="allow-scripts"></iframe>
      <pre id="canvasCode" hidden></pre>
    </div>
  </div>
</div>

<script>
const log = document.getElementById('log');
let welcome = document.getElementById('welcome');
const box = document.getElementById('box');
const btn = document.getElementById('send');
const micBtn = document.getElementById('micBtn');
const plusBtn = document.getElementById('plusBtn');
const toolsMenu = document.getElementById('toolsMenu');
const activeBar = document.getElementById('activeBar');
const newBtn = document.getElementById('newBtn');
const newBtnSide = document.getElementById('newBtnSide');
const themeBtn = document.getElementById('themeBtn');
const menuBtn = document.getElementById('menuBtn');
const sideClose = document.getElementById('sideClose');
const backdrop = document.getElementById('backdrop');
const chatList = document.getElementById('chatList');
const foot = document.getElementById('foot');
const defaultFoot = foot.textContent;
const camIn = document.getElementById('camIn');
const imgIn = document.getElementById('imgIn');
const docIn = document.getElementById('docIn');

const canvasModal = document.getElementById('canvasModal');
const canvasFrame = document.getElementById('canvasFrame');
const canvasCode = document.getElementById('canvasCode');
const cTabView = document.getElementById('cTabView');
const cTabCode = document.getElementById('cTabCode');
const cCopy = document.getElementById('cCopy');
const cClose = document.getElementById('cClose');

const hist = [];
let busy = false;
let footTimer;
let webSearch = true;
let deepSearch = false;
let deepThink = false;
let pendingFile = null;
let pendingText = null;
let speakingBtn = null;
let currentChatId = null;
let savedChats = [];

function showFoot(msg) {
  clearTimeout(footTimer);
  foot.textContent = msg;
  footTimer = setTimeout(() => { foot.textContent = defaultFoot; }, 3500);
}

function closeSideMobile() { document.body.classList.remove('side-open'); }
menuBtn.addEventListener('click', () => {
  if (window.innerWidth <= 768) document.body.classList.toggle('side-open');
  else document.body.classList.toggle('side-closed');
});
sideClose.addEventListener('click', closeSideMobile);
backdrop.addEventListener('click', closeSideMobile);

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

function autoGrow() {
  box.style.height = 'auto';
  box.style.height = Math.min(box.scrollHeight, 160) + 'px';
  btn.disabled = busy || (!box.value.trim() && !pendingFile && !pendingText);
  micBtn.disabled = busy;
  plusBtn.disabled = busy;
}
box.addEventListener('input', autoGrow);

// Histórico local salvo no aparelho (localStorage)
function loadAllChats() {
  try {
    const raw = localStorage.getItem('michell_chats_v1');
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

function saveAllChats() {
  try {
    savedChats.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (savedChats.length > 40) savedChats.length = 40;
    localStorage.setItem('michell_chats_v1', JSON.stringify(savedChats));
  } catch {
    try {
      savedChats = savedChats.slice(0, 15);
      localStorage.setItem('michell_chats_v1', JSON.stringify(savedChats));
    } catch {}
  }
}

function saveMessageToLocal(role, content, fileLabel, sources) {
  const now = Date.now();
  let ch = savedChats.find(x => x.id === currentChatId);
  if (!ch) {
    if (!currentChatId) currentChatId = 'c_' + now + '_' + Math.random().toString(36).slice(2, 7);
    const base = (content || fileLabel || 'Nova conversa').replace(/\s+/g, ' ').trim();
    const title = base.length > 48 ? base.slice(0, 48) + '…' : base;
    ch = { id: currentChatId, title, updatedAt: now, messages: [] };
    savedChats.unshift(ch);
  }
  ch.updatedAt = now;
  ch.messages.push({ role, content, fileLabel: fileLabel || null, sources: sources || [] });
  saveAllChats();
  renderChatList();
}

function renderChatList() {
  chatList.innerHTML = '';
  if (!savedChats.length) {
    const d = document.createElement('div');
    d.className = 'side-empty';
    d.textContent = 'Suas conversas aparecerão aqui automaticamente.';
    chatList.appendChild(d);
    return;
  }
  for (const ch of savedChats) {
    const row = document.createElement('div');
    row.className = 'citem' + (ch.id === currentChatId ? ' active' : '');
    const t = document.createElement('div');
    t.className = 'citem-title'; t.textContent = ch.title;
    t.onclick = () => openLocalChat(ch.id);

    const del = document.createElement('button');
    del.type = 'button'; del.className = 'cdel'; del.title = 'Apagar conversa'; del.textContent = '🗑';
    del.onclick = e => {
      e.stopPropagation();
      if (busy) return;
      savedChats = savedChats.filter(x => x.id !== ch.id);
      saveAllChats();
      if (currentChatId === ch.id) startNewChat();
      else renderChatList();
    };
    row.appendChild(t); row.appendChild(del);
    chatList.appendChild(row);
  }
}

function openLocalChat(id) {
  if (busy) return;
  const ch = savedChats.find(x => x.id === id);
  if (!ch) return;
  closeSideMobile();
  stopSpeech();
  clearWelcome();
  hist.length = 0;
  log.querySelectorAll('.row').forEach(el => el.remove());
  currentChatId = id;
  renderChatList();

  for (const m of (ch.messages || [])) {
    if (m.role === 'user') {
      const fakeFile = m.fileLabel ? { name: m.fileLabel } : null;
      addUser(m.content, fakeFile, null);
      hist.push({ role: 'user', content: m.content });
    } else {
      const { b, content } = addBot();
      content.innerHTML = md(m.content);
      appendBotExtras(b, m.content, m.sources || []);
      hist.push({ role: 'assistant', content: m.content });
    }
  }
  log.scrollTop = log.scrollHeight;
}

savedChats = loadAllChats();
renderChatList();

// Barra de ferramentas e anexos ativos
function renderActiveBar() {
  activeBar.innerHTML = '';
  document.getElementById('bWeb').textContent = webSearch ? 'ON' : 'OFF';
  document.getElementById('bWeb').className = 'badge' + (webSearch ? ' on' : '');
  document.getElementById('bDeepS').textContent = deepSearch ? 'ON' : 'OFF';
  document.getElementById('bDeepS').className = 'badge' + (deepSearch ? ' on' : '');
  document.getElementById('bThink').textContent = deepThink ? 'ON' : 'OFF';
  document.getElementById('bThink').className = 'badge' + (deepThink ? ' on' : '');

  if (!webSearch) addPill('🚫 Sem busca web', true, () => { webSearch = true; renderActiveBar(); });
  if (deepSearch) addPill('🔬 Pesquisa Aprofundada', true, () => { deepSearch = false; renderActiveBar(); });
  if (deepThink) addPill('🧠 Raciocínio Profundo', true, () => { deepThink = false; renderActiveBar(); });
  if (pendingFile) {
    const p = document.createElement('span');
    p.className = 'pill';
    if (pendingFile.preview) {
      const im = document.createElement('img');
      im.src = pendingFile.preview; p.appendChild(im);
    }
    const lbl = document.createElement('span');
    lbl.textContent = (pendingFile.preview ? '' : '📄 ') + pendingFile.name;
    const x = document.createElement('button');
    x.type = 'button'; x.textContent = '×';
    x.onclick = () => { pendingFile = null; renderActiveBar(); autoGrow(); };
    p.appendChild(lbl); p.appendChild(x);
    activeBar.appendChild(p);
  }
  if (pendingText) addPill('📄 ' + pendingText.name, false, () => { pendingText = null; renderActiveBar(); autoGrow(); });
}

function addPill(text, isMode, onClose) {
  const p = document.createElement('span');
  p.className = 'pill' + (isMode ? ' mode' : '');
  const s = document.createElement('span'); s.textContent = text;
  const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.onclick = onClose;
  p.appendChild(s); p.appendChild(x);
  activeBar.appendChild(p);
}

plusBtn.addEventListener('click', e => { e.stopPropagation(); toolsMenu.hidden = !toolsMenu.hidden; });
document.addEventListener('click', e => {
  if (!toolsMenu.hidden && !toolsMenu.contains(e.target) && e.target !== plusBtn) toolsMenu.hidden = true;
});
document.getElementById('actCam').addEventListener('click', () => { toolsMenu.hidden = true; camIn.click(); });
document.getElementById('actImg').addEventListener('click', () => { toolsMenu.hidden = true; imgIn.click(); });
document.getElementById('actDoc').addEventListener('click', () => { toolsMenu.hidden = true; docIn.click(); });
document.getElementById('togWeb').addEventListener('click', () => {
  webSearch = !webSearch; if (!webSearch) deepSearch = false; renderActiveBar();
});
document.getElementById('togDeepSearch').addEventListener('click', () => {
  deepSearch = !deepSearch; if (deepSearch) webSearch = true; renderActiveBar(); toolsMenu.hidden = true;
});
document.getElementById('togThink').addEventListener('click', () => {
  deepThink = !deepThink; renderActiveBar(); toolsMenu.hidden = true;
});
renderActiveBar();

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const max = 1280;
      let w = img.width, h = img.height;
      if (w > max || h > max) {
        if (w > h) { h = Math.round(h * max / w); w = max; }
        else { w = Math.round(w * max / h); h = max; }
      }
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = cv.toDataURL('image/jpeg', 0.82);
      resolve({ name: file.name || 'foto.jpg', mime: 'image/jpeg', data: dataUrl.split(',')[1], preview: dataUrl });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Imagem inválida')); };
    img.src = url;
  });
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(new Error('Falha ao ler arquivo'));
    fr.readAsDataURL(file);
  });
}

async function handlePickedFile(file) {
  if (!file) return;
  try {
    if (file.type && file.type.startsWith('image/')) {
      pendingText = null;
      pendingFile = await compressImage(file);
      showFoot('Imagem pronta. Digite sua pergunta ou aperte Enviar.');
    } else if (file.type === 'application/pdf' || (file.name && file.name.toLowerCase().endsWith('.pdf'))) {
      if (file.size > 1500000) { showFoot('PDF muito grande. O limite máximo é 1,5 MB.'); return; }
      const dataUrl = await readAsDataUrl(file);
      pendingText = null;
      pendingFile = { name: file.name || 'documento.pdf', mime: 'application/pdf', data: dataUrl.split(',')[1] };
      showFoot('PDF anexado. Pergunte o que deseja saber sobre ele.');
    } else {
      if (file.size > 300000) { showFoot('Arquivo de texto muito grande (máx 300 KB).'); return; }
      const txt = await file.text();
      pendingFile = null;
      pendingText = { name: file.name || 'arquivo.txt', text: txt.slice(0, 32000) };
      showFoot('Arquivo anexado. Digite sua pergunta ou envie.');
    }
    renderActiveBar(); autoGrow(); box.focus();
  } catch { showFoot('Não foi possível carregar este arquivo.'); }
}

camIn.addEventListener('change', () => { handlePickedFile(camIn.files[0]); camIn.value = ''; });
imgIn.addEventListener('change', () => { handlePickedFile(imgIn.files[0]); imgIn.value = ''; });
docIn.addEventListener('change', () => { handlePickedFile(docIn.files[0]); docIn.value = ''; });
box.addEventListener('paste', async e => {
  const items = (e.clipboardData && e.clipboardData.items) || [];
  for (const it of items) {
    if (it.type && it.type.startsWith('image/')) {
      e.preventDefault();
      const f = it.getAsFile();
      if (f) await handlePickedFile(f);
      break;
    }
  }
});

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
    for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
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
    box.placeholder = 'Pergunte algo, cole um print ou use o +…';
    autoGrow(); box.focus();
  };
  micBtn.addEventListener('click', () => {
    if (busy) return;
    if (listening) { try { rec.stop(); } catch {} return; }
    try { rec.start(); } catch { showFoot('Aguarde um instante e toque no microfone novamente.'); }
  });
}

function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (speakingBtn) { speakingBtn.textContent = '🔊 Ouvir'; speakingBtn = null; }
}
function cleanForSpeech(s) {
  return s.replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60/g, ' Bloco de código. ')
    .replace(/[*_#\x60>]/g, '').replace(/\[\d{1,2}\]/g, '').trim();
}

let currentCanvasCode = '';
function openCanvas(code) {
  currentCanvasCode = code;
  canvasCode.textContent = code;
  canvasFrame.srcdoc = code;
  canvasFrame.hidden = false;
  canvasCode.hidden = true;
  canvasModal.hidden = false;
}
cTabView.addEventListener('click', () => { canvasFrame.hidden = false; canvasCode.hidden = true; });
cTabCode.addEventListener('click', () => { canvasFrame.hidden = true; canvasCode.hidden = false; });
cCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentCanvasCode);
    cCopy.textContent = 'Copiado ✓';
    setTimeout(() => { cCopy.textContent = 'Copiar'; }, 1500);
  } catch {}
});
cClose.addEventListener('click', () => { canvasModal.hidden = true; canvasFrame.srcdoc = ''; });
canvasModal.addEventListener('click', e => {
  if (e.target === canvasModal) { canvasModal.hidden = true; canvasFrame.srcdoc = ''; }
});

log.addEventListener('click', async e => {
  const cp = e.target.closest('.copy-code');
  if (cp) {
    const code = cp.closest('.codewrap').querySelector('code').textContent;
    try {
      await navigator.clipboard.writeText(code);
      cp.textContent = 'Copiado ✓';
      setTimeout(() => { cp.textContent = 'Copiar'; }, 1500);
    } catch {}
    return;
  }
  const run = e.target.closest('.run-code');
  if (run) openCanvas(run.closest('.codewrap').querySelector('code').textContent);
});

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
      const mLang = parts[i].match(/^([a-zA-Z0-9_+-]{1,20})\n/);
      const lang = mLang ? mLang[1].toLowerCase() : '';
      const code = mLang ? parts[i].slice(mLang[0].length) : parts[i];
      const canRun = lang === 'html' || lang === 'htm' || lang === 'svg' || (!lang && code.indexOf('&lt;html') !== -1);
      out += '<div class="codewrap"><div class="codebar"><span>' + (lang || 'código') + '</span><span class="codeacts">' +
        (canRun ? '<button type="button" class="cbtn run-code">▶ Visualizar</button>' : '') +
        '<button type="button" class="cbtn copy-code">Copiar</button></span></div><pre><code>' + code + '</code></pre></div>';
    } else {
      out += formatInline(parts[i]);
    }
  }
  return out;
}

function clearWelcome() {
  if (welcome) { welcome.remove(); welcome = null; }
}

function addUser(text, fileObj, txtObj) {
  clearWelcome();
  const row = document.createElement('div');
  row.className = 'row user';
  const b = document.createElement('div');
  b.className = 'bubble';
  if (fileObj && fileObj.preview) {
    const im = document.createElement('img');
    im.className = 'u-img'; im.src = fileObj.preview; b.appendChild(im);
  } else if (fileObj) {
    const f = document.createElement('div');
    f.className = 'u-file'; f.textContent = '📄 ' + fileObj.name; b.appendChild(f);
  }
  if (txtObj) {
    const f = document.createElement('div');
    f.className = 'u-file'; f.textContent = '📄 ' + txtObj.name; b.appendChild(f);
  }
  if (text) {
    const s = document.createElement('span');
    s.textContent = text; b.appendChild(s);
  }
  row.appendChild(b);
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}

function addBot() {
  clearWelcome();
  const row = document.createElement('div');
  row.className = 'row bot';
  const av = document.createElement('div');
  av.className = 'avatar'; av.setAttribute('aria-hidden', 'true');
  av.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>';
  const b = document.createElement('div');
  b.className = 'bubble';
  const content = document.createElement('div');
  content.className = 'content';
  b.appendChild(content);
  row.appendChild(av); row.appendChild(b);
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
  return { b, content };
}

function appendBotExtras(b, fullText, srcsList) {
  const meta = document.createElement('div');
  meta.className = 'meta';
  const cp = document.createElement('button');
  cp.type = 'button'; cp.className = 'act'; cp.textContent = 'Copiar';
  cp.onclick = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      cp.textContent = 'Copiado ✓';
      setTimeout(() => { cp.textContent = 'Copiar'; }, 1800);
    } catch {}
  };
  meta.appendChild(cp);

  if ('speechSynthesis' in window) {
    const sp = document.createElement('button');
    sp.type = 'button'; sp.className = 'act'; sp.textContent = '🔊 Ouvir';
    sp.onclick = () => {
      if (speakingBtn === sp) { stopSpeech(); return; }
      stopSpeech();
      const u = new SpeechSynthesisUtterance(cleanForSpeech(fullText));
      u.lang = 'pt-BR';
      u.onend = u.onerror = () => { if (speakingBtn === sp) { sp.textContent = '🔊 Ouvir'; speakingBtn = null; } };
      speakingBtn = sp; sp.textContent = '⏹ Parar';
      window.speechSynthesis.speak(u);
    };
    meta.appendChild(sp);
  }
  b.appendChild(meta);

  if (srcsList && srcsList.length) {
    const box2 = document.createElement('div');
    box2.className = 'src';
    srcsList.slice(0, 8).forEach(s => {
      if (!s.url || !s.url.startsWith('https://')) return;
      const a = document.createElement('a');
      a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = '↗ ' + (s.title || s.url);
      box2.appendChild(a);
    });
    b.appendChild(box2);
  }
}

function setStatus(el, msg) {
  el.innerHTML = '<span class="status"><span class="dots"><i></i><i></i><i></i></span><span>' + esc(msg) + '</span></span>';
}

async function send(preset) {
  if (listening && rec) { try { rec.stop(); } catch {} }
  stopSpeech();
  toolsMenu.hidden = true;

  const rawText = (typeof preset === 'string' ? preset : box.value).trim();
  const fileObj = typeof preset === 'string' ? null : pendingFile;
  const txtObj = typeof preset === 'string' ? null : pendingText;
  if ((!rawText && !fileObj && !txtObj) || busy) return;

  busy = true;
  box.value = '';
  pendingFile = null;
  pendingText = null;
  renderActiveBar();
  autoGrow();

  addUser(rawText, fileObj, txtObj);

  let sendContent = rawText;
  if (txtObj) {
    sendContent = (rawText ? rawText + '\n\n' : 'Analise este arquivo:\n\n') +
      '[Arquivo: ' + txtObj.name + ']\n' + txtObj.text;
  }
  const userMsg = { role: 'user', content: sendContent };
  if (fileObj) userMsg.file = { name: fileObj.name, mime: fileObj.mime, data: fileObj.data };
  hist.push(userMsg);

  const fileLabel = fileObj ? fileObj.name : (txtObj ? txtObj.name : null);
  saveMessageToLocal('user', sendContent, fileLabel, null);

  const payloadMsgs = hist.slice(-19).map((m, idx, arr) => {
    if (m.file && idx >= arr.length - 3) return m;
    return { role: m.role, content: m.content };
  });

  const { b, content } = addBot();
  setStatus(content, 'Pensando…');
  let full = '';
  const srcs = new Map();

  try {
    const r = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: payloadMsgs, webSearch, deepSearch, deepThink })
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
    const srcsArr = [...srcs].map(([url, title]) => ({ url, title }));
    appendBotExtras(b, full, srcsArr);
    saveMessageToLocal('assistant', full, null, srcsArr);
  } catch (e) {
    if (full) {
      content.innerHTML = md(full);
      hist.push({ role: 'assistant', content: full });
      saveMessageToLocal('assistant', full, null, []);
    } else {
      content.textContent = e.srv ? e.message : 'Não consegui responder agora. Tente de novo.';
      hist.pop();
    }
  }
  busy = false;
  autoGrow();
  box.focus();
}

function startNewChat() {
  if (busy) return;
  if (listening && rec) { try { rec.stop(); } catch {} }
  stopSpeech();
  clearWelcome();
  closeSideMobile();
  currentChatId = null;
  hist.length = 0;
  pendingFile = null;
  pendingText = null;
  renderActiveBar();
  renderChatList();
  log.querySelectorAll('.row').forEach(el => el.remove());
  box.value = '';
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
newBtn.addEventListener('click', startNewChat);
newBtnSide.addEventListener('click', startNewChat);
</script>
</body>
</html>`;

const SYSTEM = [
  'Você é o Assistente Michell: humano, próximo, natural e DIRETO AO PONTO.',
  'Fale em português do Brasil leve e conversacional, sem rodeios nem enrolação. Entregue a resposta principal já nas primeiras linhas.',
  'Interprete sempre a intenção real e o nicho da pergunta pelo contexto:',
  '- ESPORTES / JOGOS: se o usuário perguntar sobre "jogos de hoje", "resultados", "placar" ou um time sem dizer a modalidade, entenda que é sobre futebol (campeonatos do Brasil e principais ligas). Entregue os placares, horários e confrontos reais encontrados na pesquisa (ex: Time A 2 x 1 Time B), de forma limpa e objetiva. NUNCA responda apenas recomendando sites ("você pode olhar no site X ou Y") quando houver informação disponível; só diga que o placar ainda não saiu se o jogo ainda não começou ou não constar nos resultados.',
  '- COMPRAS / PRODUTOS: indique de 3 a 4 boas lojas explicando por que cada uma vale a pena, com Prós e Contras curtos e diretos, e feche com um Veredito sincero para ajudar na escolha.',
  '- OUTROS NICHOS (notícias, finanças, tecnologia, saúde, estudos): vá direto à resposta prática adaptada ao assunto, usando listas curtas quando facilitar.',
  'Nunca invente placares, preços ou fatos; se algum dado exato não aparecer na busca, diga objetivamente o que foi possível confirmar.'
].join(' ');

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']);

// Limite anti-spam por IP (10 perguntas por minuto), sem limite diário.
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

// Interpreta intenção, nicho e reescreve a consulta de busca com data e contexto.
async function planejarBusca(messages, apiKey, hojeBr, horaBr) {
  const last = messages[messages.length - 1].content || '';
  const fallback = { search: true, niche: 'geral', query: last.slice(0, 300), topic: 'general', timeRange: null };
  const recent = messages.slice(-4).map(m => (m.role === 'user' ? 'Usuário: ' : 'Assistente: ') + String(m.content || '').slice(0, 300)).join('\n');
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 2800);
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'Agora no Brasil é ' + hojeBr + ' às ' + horaBr + '. Analise a última pergunta considerando o contexto da conversa e devolva APENAS JSON válido: {"search":boolean,"niche":string,"query":string,"topic":"news"|"general","timeRange":"day"|"week"|null}. Regras: 1) search=false só para saudações simples, pedidos de programação/código puro ou conversa sem necessidade de dados da internet; 2) Para "jogos de hoje", "placares", "resultados", entenda o nicho "esportes" (futebol Brasil) e monte uma query clara com data (ex: "placares resultados jogos futebol hoje ' + hojeBr + ' Brasileirão"); 3) Para perguntas curtas de continuação ("e o do Flamengo?", "quanto custa?"), complete a query usando o assunto anterior; 4) topic="news" para esportes/placares/notícias/cotações recentes, senão "general"; 5) timeRange="week" para jogos/resultados de hoje ou ontem, "day" para notícia urgente de última hora, null para temas gerais.'
          }]
        },
        contents: [{ role: 'user', parts: [{ text: recent }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: 'minimal' },
          maxOutputTokens: 180
        }
      }),
      signal: ac.signal
    });
    if (!r.ok) return fallback;
    const d = await r.json();
    const rawTxt = d?.candidates?.[0]?.content?.parts?.find(p => p.text && !p.thought)?.text || '';
    const obj = JSON.parse(rawTxt);
    return {
      search: obj.search !== false,
      niche: String(obj.niche || 'geral').slice(0, 40),
      query: String(obj.query || last).slice(0, 360),
      topic: obj.topic === 'news' ? 'news' : 'general',
      timeRange: (obj.timeRange === 'day' || obj.timeRange === 'week') ? obj.timeRange : null
    };
  } catch { return fallback; }
  finally { clearTimeout(timer); }
}

async function runTavily(query, key, opts) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), opts.deep ? 9000 : 5500);
  try {
    const payload = {
      query: query.slice(0, 380),
      search_depth: opts.deep ? 'advanced' : 'basic',
      topic: opts.topic === 'news' ? 'news' : 'general',
      chunks_per_source: 3,
      max_results: opts.deep ? 8 : 6,
      include_answer: true
    };
    if (opts.timeRange) payload.time_range = opts.timeRange;
    if (payload.topic === 'general') payload.country = 'brazil';

    const r = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ac.signal
    });
    if (!r.ok) return { answer: '', results: [] };
    const d = await r.json();
    const results = (d.results || []).filter(x => x && x.url && x.url.startsWith('https://')).slice(0, opts.deep ? 8 : 6);
    return { answer: d.answer || '', results };
  } catch { return { answer: '', results: [] }; }
  finally { clearTimeout(timer); }
}

async function pesquisar(plan, key, deep) {
  if (!key || !plan.query.trim()) return { answer: '', results: [] };
  let out = await runTavily(plan.query, key, { deep, topic: plan.topic, timeRange: plan.timeRange });
  if (!out.results.length && plan.topic === 'news') {
    out = await runTavily(plan.query, key, { deep, topic: 'general', timeRange: plan.timeRange || 'week' });
  }
  return out;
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

    let body;
    try {
      const raw = await req.text();
      if (raw.length > 3500000) return fail('Arquivo ou pedido grande demais.');
      body = JSON.parse(raw);
    } catch { return fail('Pedido inválido.'); }

    const messages = body && body.messages;
    const webSearch = body.webSearch !== false;
    const deepSearch = Boolean(body.deepSearch);
    const deepThink = Boolean(body.deepThink);

    const fileOk = f => !f || (
      typeof f === 'object' &&
      ALLOWED_MIME.has(f.mime) &&
      typeof f.data === 'string' &&
      f.data.length > 0 &&
      f.data.length <= 2400000
    );
    const ok = m => m &&
      (m.role === 'user' || m.role === 'assistant') &&
      typeof m.content === 'string' &&
      m.content.length <= (m.role === 'assistant' ? 20000 : 40000) &&
      (m.content.length > 0 || (m.role === 'user' && m.file)) &&
      fileOk(m.file);

    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20 || !messages.every(ok)) {
      return fail('Pedido inválido.');
    }

    const model = env.GEMINI_MODEL_NAME || 'gemini-3.5-flash-lite';
    const { readable, writable } = new TransformStream();
    const w = writable.getWriter();
    const send = o => w.write(line(o));

    ctx.waitUntil((async () => {
      try {
        const lastMsg = messages[messages.length - 1];
        const lastText = lastMsg.content || '';
        const brNow = new Date(Date.now() - 3 * 3600 * 1000);
        const hojeBr = brNow.toISOString().slice(0, 10);
        const horaBr = brNow.toISOString().slice(11, 16);

        let plan = { search: false, niche: 'geral', query: lastText, topic: 'general', timeRange: null };
        if (webSearch && env.TAVILY_API_KEY && lastText.trim().length > 0 && (!lastMsg.file || deepSearch)) {
          plan = await planejarBusca(messages, env.GEMINI_API_KEY, hojeBr, horaBr);
          if (deepSearch) plan.search = true;
        }

        let searchData = { answer: '', results: [] };
        if (plan.search) {
          await send({ st: deepSearch ? 'Fazendo pesquisa aprofundada…' : 'Pesquisando na web…' });
          searchData = await pesquisar(plan, env.TAVILY_API_KEY, deepSearch);
        }

        let sistema = SYSTEM + ' Hoje no Brasil é ' + hojeBr + ' (' + horaBr + ').';
        if (plan.niche) sistema += ' Nicho identificado da pergunta: ' + plan.niche + '.';

        if (searchData.answer || searchData.results.length) {
          sistema += (deepSearch
            ? ' Responda de forma completa, objetiva e organizada em tópicos usando os dados reais abaixo.'
            : ' Responda de forma direta e objetiva usando os dados reais encontrados abaixo (sem apenas indicar sites para o usuário visitar).') +
            ' Use citações discretas [1], [2] apenas em números, placares ou dados específicos.\n\n';
          if (searchData.answer) {
            sistema += 'RESUMO DA PESQUISA:\n' + String(searchData.answer).slice(0, 1500) + '\n\n';
          }
          if (searchData.results.length) {
            sistema += 'RESULTADOS DA PESQUISA:\n' +
              searchData.results.map((x, i) => '[' + (i + 1) + '] ' + (x.title || x.url) + ' (' + x.url + ')\n' + String(x.content || '').slice(0, 1400)).join('\n\n');
          }
        } else if (!webSearch) {
          sistema += ' A pesquisa na web foi desativada pelo usuário nesta pergunta.';
        } else if (plan.search && !lastMsg.file) {
          sistema += ' A pesquisa na web não encontrou dados atualizados suficientes agora. Seja sincero, ajude no que souber e não invente resultados.';
        }

        await send({ st: deepThink ? 'Analisando profundamente…' : 'Escrevendo resposta…' });

        const modelos = deepThink
          ? ['gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-3.6-flash', 'gemini-3.5-flash-lite']
          : [...new Set([model, 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-4-hydrogen'])];

        const contents = messages.map(m => {
          const parts = [];
          if (m.content) parts.push({ text: m.content });
          else if (m.file) parts.push({ text: 'Analise esta imagem ou documento e ajude o usuário.' });
          if (m.role === 'user' && m.file) {
            parts.push({ inlineData: { mimeType: m.file.mime, data: m.file.data } });
          }
          return { role: m.role === 'assistant' ? 'model' : 'user', parts };
        });

        let r;
        let lastErr = '';
        for (let i = 0; i < modelos.length; i++) {
          const m = modelos[i];
          const bodyObj = { systemInstruction: { parts: [{ text: sistema }] }, contents };
          if (m.startsWith('gemini-3') || m.startsWith('gemini-4')) {
            const level = deepThink ? 'high' : ((m.includes('flash-lite') || m.includes('3.6-flash')) ? 'minimal' : 'low');
            bodyObj.generationConfig = { thinkingConfig: { thinkingLevel: level } };
          }
          const ac = new AbortController();
          const timer = setTimeout(() => ac.abort(), deepThink ? 30000 : 10000);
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

        if (!r) { await send({ e: lastErr || 'Não foi possível conectar à IA.' }); return; }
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
        for (const x of searchData.results) await send({ s: { url: x.url, title: x.title || x.url } });
      } catch { try { await send({ e: 'Falha de conexão' }); } catch {} }
      finally { try { await w.close(); } catch {} }
    })());

    return new Response(readable, { headers: SSE });
  }
};
