# Bob Lost Clip

Plataforma multiusuário para criar clips da Twitch por comandos em bots. Cada conta conecta sua própria Twitch, usa chaves de API individuais e acessa somente seus próprios clips.

## Recursos
- Cadastro e login por e-mail e senha.
- Sessões persistentes em PostgreSQL.
- Conexão Twitch independente por usuário.
- Tokens Twitch criptografados com AES-256-GCM no banco.
- Chaves de API individuais; somente o hash é armazenado.
- Histórico de clips isolado por usuário.
- Renovação automática dos tokens Twitch.
- Integrações HTTP para Nightbot, StreamElements, Wizebot e outros bots que aceitem chamadas HTTP.

## Variáveis obrigatórias no Render
- `DATABASE_URL`: URL do PostgreSQL.
- `SESSION_SECRET`: segredo aleatório com pelo menos 32 caracteres.
- `TOKEN_ENCRYPTION_KEY`: segredo aleatório diferente de SESSION_SECRET, com pelo menos 32 caracteres.
- `TWITCH_CLIENT_ID` e `TWITCH_CLIENT_SECRET`.
- `TWITCH_REDIRECT_URI=https://bob-lost-clip.onrender.com/auth/twitch/callback`.

Não publique nem compartilhe segredos. Guarde uma cópia segura de `TOKEN_ENCRYPTION_KEY`: trocá-la sem migrar os dados impede a descriptografia dos tokens Twitch já armazenados.

## Endpoints principais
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
| GET | /api/clips | Sessão ou API key Bearer |
| GET | /api/clips/:id | Sessão ou API key Bearer |
| GET | /api/clips/create?key=... | API key na URL; resposta em texto para URL fetch |\n| POST | /api/clips/create?key=... | API key na URL; resposta JSON para ação API call do WizeBot |

## Configurar um bot
1. Entre no Bob Lost Clip e conecte sua conta Twitch.
2. Abra **Integrações** e gere uma chave exclusiva para o bot desejado.
3. Copie a URL ou o comando exibido no painel e cadastre-o no comando personalizado do bot.
4. Teste o comando durante uma transmissão ao vivo.

Endpoint de criação para bots com suporte a URL fetch:
`https://bob-lost-clip.onrender.com/api/clips/create?key=SUA_CHAVE`

Exemplo:
`$(urlfetch https://bob-lost-clip.onrender.com/api/clips/create?key=SUA_CHAVE)`

O nome do comando (por exemplo `!clip`) é definido no painel do bot. A chave na URL é uma credencial: mantenha o comando restrito à configuração privada do bot, nunca a publique em mensagens ou overlays. Se a chave vazar, revogue-a em **Minha API** e gere outra.

A criação de clips é assíncrona na Twitch. A API retorna o endereço do clip assim que a Twitch fornece o identificador; a página pode levar alguns instantes para ficar disponível.\n\nPara o WizeBot, use a ação **API call (URL)** com método POST e a URL gerada na aba Integrações. A resposta segue o formato JSON esperado pelo WizeBot: `{ "status": "OK", "text_to_return": "URL_DO_CLIP" }`; quando não for possível criar o clip, retorna `status: "KO"` com a explicação.

## API com cabeçalho
```http
POST /api/clips
Authorization: Bearer blc_SUA_CHAVE
Content-Type: application/json

{ "hasDelay": false }
```

## Desenvolvimento local
1. Node.js 20 ou superior.
2. Configure as variáveis de ambiente descritas acima.
3. Execute `npm install`, `npm run build` e `npm start`.
4. Abra o painel e conecte sua Twitch.

O GitHub armazena o código e o Render hospeda a aplicação. O workflow de CI compila o TypeScript em cada push para `main`.
