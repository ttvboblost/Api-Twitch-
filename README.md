# Bob Lost Clip

Plataforma multiusuário para criar clips da Twitch por comandos HTTP em bots como Nightbot, StreamElements e Wizebot (a compatibilidade exata depende das variáveis e do formato de resposta aceitos por cada bot).

## Arquitetura atual
- Cadastro e login por e-mail e senha.
- Sessões persistentes em PostgreSQL.
- Conexão Twitch independente por usuário.
- Tokens Twitch criptografados com AES-256-GCM no banco.
- Chaves de API individuais; o banco guarda somente o hash.
- Histórico e consulta de clips isolados por usuário.
- Renovação automática do token Twitch de cada conta.

## Variáveis obrigatórias no Render
Configure:
- `DATABASE_URL`: URL interna/externa do PostgreSQL criado no Render.
- `SESSION_SECRET`: segredo aleatório com pelo menos 32 caracteres.
- `TOKEN_ENCRYPTION_KEY`: outro segredo aleatório, diferente do SESSION_SECRET, com pelo menos 32 caracteres.
- `TWITCH_CLIENT_ID` e `TWITCH_CLIENT_SECRET`.
- `TWITCH_REDIRECT_URI=https://bob-lost-clip.onrender.com/auth/twitch/callback`.

Não altere nem compartilhe os segredos no GitHub ou no chat. Guarde uma cópia segura de `TOKEN_ENCRYPTION_KEY`: trocar essa chave sem migrar os dados impede a descriptografia dos tokens Twitch já armazenados.

## Rotas
| Método | Rota | Acesso |
|---|---|---|
| POST | /api/register | Público |
| POST | /api/login | Público |
| POST | /api/logout | Sessão |
| GET | /api/me | Sessão |
| GET | /auth/twitch | Sessão |
| GET | /auth/twitch/callback | OAuth |
| GET | /api/auth/status | Sessão |
| DELETE | /api/auth/twitch | Sessão |
| POST | /api/keys | Sessão |
| GET | /api/keys | Sessão |
| DELETE | /api/keys/:id | Sessão |
| POST | /api/clips | API key Bearer |
| GET | /api/clips | API key Bearer |
| GET | /api/clips/:id | API key Bearer |

## Uso da API
Cada usuário cria uma chave no painel/endpoint autenticado e usa sua própria chave:
```http
POST /api/clips
Authorization: Bearer blc_SUA_CHAVE
Content-Type: application/json

{ "hasDelay": false }
```

A criação de clips é assíncrona na Twitch. Consulte o ID retornado em `GET /api/clips/:id`.

## Desenvolvimento local
1. Node.js 20+.
2. Copie `.env.example` para `.env` e preencha as variáveis.
3. Execute `npm install`, `npm run build` e `npm run dev`.
4. Cadastre-se em `/api/register`, entre e abra `/auth/twitch`.

GitHub armazena o código; Render hospeda a aplicação e o PostgreSQL. O painel visual existente ainda precisa ser ligado a estas rotas para oferecer cadastro, login, conexão e gerenciamento de chaves pela interface.
