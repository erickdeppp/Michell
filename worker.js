// Tudo em um arquivo: tela do chat (HTML) + servidor.
// Fluxo: pergunta -> pesquisa na web (Tavily, grátis) -> resposta em tempo real (Google Gemini, grátis).
const HTML = "<!doctype html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>Chat IA</title>\n<style>\n:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);color-scheme:light;--bg:#faf9f5;--fg:#1f1e1d;--muted:#6b6a68;--user:#e9e6dc;--bot:#fff;--accent:#c96442;--line:#e2dfd3}\n@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#262624;--fg:#f0eee6;--muted:#a3a19a;--user:#3a3935;--bot:#30302e;--accent:#d97757;--line:#41403c}}\nhtml{height:100%}\nbody{height:100%;margin:0;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif}\nheader{padding:14px 16px;border-bottom:1px solid var(--line);font-weight:600}\n#log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}\n.m{max-width:88%;padding:10px 14px;border-radius:16px;overflow-wrap:anywhere}\n.m span{white-space:pre-wrap}\n.user{align-self:flex-end;background:var(--user)}\n.bot{align-self:flex-start;background:var(--bot);border:1px solid var(--line)}\n.src{margin-top:8px;font-size:13px;display:flex;flex-direction:column;gap:2px}\n.src a{color:var(--accent);text-decoration:none}\nform{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--line);max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}\ntextarea{flex:1;resize:none;font:inherit;color:var(--fg);background:var(--bot);border:1px solid var(--line);border-radius:12px;padding:10px 12px;max-height:120px}\nbutton{font:inherit;font-weight:600;color:#fff;background:var(--accent);border:0;border-radius:12px;padding:0 18px;cursor:pointer}\nbutton:disabled{opacity:.5}\n</style>\n</head>\n<body>\n<header>Chat IA</header>\n<div id=\"log\"></div>\n<form id=\"f\">\n<textarea id=\"box\" rows=\"1\" placeholder=\"Pergunte algo…\" aria-label=\"Pergunta\"></textarea>\n<button id=\"send\" type=\"submit\">Enviar</button>\n</form>\n<script>\nconst log=document.getElementById('log'),box=document.getElementById('box'),btn=document.getElementById('send');\nconst hist=[];let busy=false;\nfunction add(role,text){\n  const d=document.createElement('div');d.className='m '+role;\n  const s=document.createElement('span');s.textContent=text;d.appendChild(s);\n  log.appendChild(d);log.scrollTop=log.scrollHeight;return s;\n}\nadd('bot','Olá! Pergunte qualquer coisa: eu pesquiso na web e respondo com as fontes.');\nasync function send(){\n  const q=box.value.trim();if(!q||busy)return;\n  busy=true;btn.disabled=true;box.value='';\n  add('user',q);hist.push({role:'user',content:q});\n  const out=add('bot','Pensando…');let full='';const srcs=new Map();\n  try{\n    const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist.slice(-19)})});\n    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';\n    while(true){\n      const {done,value}=await rd.read();if(done)break;\n      buf+=dec.decode(value,{stream:true});\n      const parts=buf.split('\\n\\n');buf=parts.pop();\n      for(const p of parts){\n        if(!p.startsWith('data: '))continue;\n        const o=JSON.parse(p.slice(6));\n        if(o.e){const er=new Error(o.e);er.srv=true;throw er}\n        if(o.st&&!full)out.textContent=o.st;\n        if(o.t){full+=o.t;out.textContent=full}\n        if(o.s)srcs.set(o.s.url,o.s.title||o.s.url);\n        log.scrollTop=log.scrollHeight;\n      }\n    }\n    if(!full)throw new Error('vazio');\n    hist.push({role:'assistant',content:full});\n    if(srcs.size){\n      const box2=document.createElement('div');box2.className='src';\n      [...srcs].slice(0,5).forEach(([u,t])=>{\n        if(!u.startsWith('https://'))return;\n        const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.textContent='↗ '+t;box2.appendChild(a);\n      });\n      out.parentNode.appendChild(box2);\n    }\n  }catch(e){\n    out.textContent=full||(e.srv?e.message:'Não consegui responder agora. Tente de novo.');\n    if(!full)hist.pop();else hist.push({role:'assistant',content:full});\n  }\n  busy=false;btn.disabled=false;box.focus();\n}\ndocument.getElementById('f').addEventListener('submit',e=>{e.preventDefault();send()});\nbox.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});\n</script>\n</body>\n</html>\n";

const SYSTEM = 'Você é um assistente útil. Responda em português do Brasil, de forma clara e direta.';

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

// Pesquisa na web com a Tavily. Se falhar ou não houver chave, devolve lista vazia.
async function pesquisar(query, key) {
  if (!key) return [];
  try {
    const r = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query.slice(0, 380), search_depth: 'basic', max_results: 5, include_answer: false })
    });
    if (!r.ok) return [];
    const d = await r.json();
    return (d.results || []).filter(x => x && x.url && x.url.startsWith('https://')).slice(0, 5);
  } catch { return []; }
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
        const corpo = JSON.stringify({
          systemInstruction: { parts: [{ text: sistema }] },
          contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
        });

        let r;
        for (let i = 0; i < modelos.length; i++) {
          r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + modelos[i] + ':streamGenerateContent?alt=sse', {
            method: 'POST',
            headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'content-type': 'application/json' },
            body: corpo
          });
          if (r.ok) break;
          if (i < modelos.length - 1 && (r.status === 503 || r.status === 429 || r.status === 404)) {
            try { await r.body?.cancel(); } catch {}
            continue;
          }
          break;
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
};.text });
          }
        }
        for (const x of results) await send({ s: { url: x.url, title: x.title || x.url } });
      } catch { try { await send({ e: 'Falha de conexão' }); } catch {} }
      finally { try { await w.close(); } catch {} }
    })());

    return new Response(readable, { headers: SSE });
  }
};
