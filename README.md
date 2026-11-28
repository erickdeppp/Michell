# Chat IA com pesquisa na web, 100% grátis

- Hospedagem: Cloudflare Workers (plano gratuito, sem cartão)
- IA com pesquisa na web: Google Gemini com Google Search (chave gratuita do Google AI Studio)
- Código: GitHub, com publicação automática a cada alteração

## Arquivos (todos na raiz do repositório, sem pastas)
- `worker.js`: servidor e tela do chat, tudo em um arquivo
- `wrangler.toml`: configuração da Cloudflare
- `package.json`: dependências
- `.gitignore` e `.dev.vars.example`: segurança (opcionais)

## Limites gratuitos (consultados em novembro de 2026; podem mudar)
- Cloudflare: 100 mil requisições por dia.
- Google Gemini: limite diário de perguntas com pesquisa que varia por modelo e conta. Veja o seu em aistudio.google.com (Rate limits). Quando acabar, o chat avisa.
- No plano gratuito, o Google pode usar as conversas para melhorar os produtos dele. Não envie dados sensíveis.

## Passo 1: chave gratuita do Google
Entre em aistudio.google.com/apikey, clique em "Create API key" e copie a chave.

## Passo 2: GitHub (pelo site)
1. Em github.com, crie um repositório novo (botão "New").
2. Clique em "uploading an existing file" e envie `worker.js`, `wrangler.toml` e `package.json` direto na raiz (sem pasta). Clique em "Commit changes".

## Passo 3: Cloudflare
1. Crie conta grátis em dash.cloudflare.com.
2. Vá em Workers & Pages > Create > Import a repository, conecte o GitHub e escolha o repositório.
3. Deixe o comando de deploy padrão (`npx wrangler deploy`) e confirme.
4. Depois do deploy, abra o projeto > Settings > Variables and Secrets > Add. Crie um **Secret** chamado `GEMINI_API_KEY`, cole a chave do Google e salve.
5. Faça um novo deploy (Deployments > Retry). O endereço do app aparece em Settings > Domains & Routes (algo como `https://chat-ia.SEU_USUARIO.workers.dev`).

Cada alteração enviada ao GitHub publica sozinha.

## Problemas comuns
- "entry-point file was not found": o `worker.js` não está na raiz do repositório. Confira se ele aparece na lista de arquivos da página principal do repositório.
- Resposta "Servidor sem chave configurada": falta criar o Secret `GEMINI_API_KEY` (passo 3.4) ou fazer o novo deploy depois dele.
- "O limite gratuito da IA acabou": volte no dia seguinte ou troque `GEMINI_MODEL` no `wrangler.toml` por outro modelo com limite gratuito maior.

## Segurança
- A chave fica só como Secret na Cloudflare, nunca no código nem no GitHub.
- Cada visitante pode fazer 10 perguntas por minuto, com no máximo 20 mensagens de histórico.
- O app é público: o limite gratuito do Google é compartilhado por todos que usarem o link.
