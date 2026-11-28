# Chat IA com pesquisa na web, 100% grátis

- **Hospedagem:** Cloudflare Workers (plano gratuito, sem cartão de crédito)
- **IA com pesquisa na web:** Google Gemini com Google Search (chave gratuita do Google AI Studio)
- **Código:** GitHub, com publicação automática a cada alteração

Arquivos: `public/index.html` (tela do chat), `src/worker.js` (servidor, guarda a chave), `wrangler.toml` (configuração).

## Limites do plano gratuito (valores consultados em novembro de 2026; podem mudar)
- Cloudflare: 100 mil requisições por dia. A tela em si não conta, só as perguntas.
- Google Gemini: o plano gratuito tem limite diário de perguntas com pesquisa na web, que varia por modelo e conta. Veja o seu em aistudio.google.com (menu "Rate limits"). Quando acabar, o chat avisa e volta no dia seguinte.
- No plano gratuito do Google, o conteúdo das conversas pode ser usado para melhorar os produtos deles. Não envie dados sensíveis.

## Passo 1: chave gratuita do Google
1. Entre em aistudio.google.com/apikey com sua conta Google.
2. Clique em "Create API key" e copie a chave.

## Passo 2: GitHub
1. Crie um repositório vazio em github.com (botão "New"), sem README.
2. Na pasta do projeto:

        git init
        git add .
        git commit -m "Primeira versão"
        git branch -M main
        git remote add origin https://github.com/SEU_USUARIO/chat-ia.git
        git push -u origin main

## Passo 3: Cloudflare (publicação automática pelo GitHub)
1. Crie uma conta grátis em dash.cloudflare.com.
2. Vá em **Workers & Pages > Create > Import a repository**, conecte o GitHub e escolha o repositório `chat-ia`.
3. Deixe o comando de deploy padrão (`npx wrangler deploy`) e confirme.
4. Quando terminar, abra o projeto em **Settings > Variables and Secrets > Add**, crie um **Secret** chamado `GEMINI_API_KEY` com a chave do Google e salve. Depois faça um novo deploy (**Deployments > Retry** ou um novo commit).
5. O endereço do app aparece em **Settings > Domains & Routes**, algo como `https://chat-ia.SEU_USUARIO.workers.dev`.

A partir daí, cada `git push` publica a nova versão sozinho.

### Alternativa pelo computador (sem conectar o GitHub)
Com Node.js instalado:

        npm install
        npx wrangler login
        npx wrangler secret put GEMINI_API_KEY
        npx wrangler deploy

Para testar localmente: copie `.dev.vars.example` para `.dev.vars`, coloque a chave e rode `npm run dev`.

## Segurança
- A chave fica só como Secret na Cloudflare, nunca no código nem no GitHub.
- Cada visitante pode fazer 10 perguntas por minuto, com no máximo 20 mensagens de histórico.
- O app é público: o limite gratuito do Google é compartilhado por todos que usarem o link.
