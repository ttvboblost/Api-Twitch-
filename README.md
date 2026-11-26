# API Twitch Clips

API REST independente para autenticar uma conta Twitch e solicitar/consultar clips da transmissão ao vivo.

## Primeira versão
- OAuth Authorization Code com proteção de state.
- Escopo Twitch `clips:edit`.
- Solicitação de criação de clips e consulta pelo ID.
- Endpoints protegidos por API Key Bearer.
- Validação de entrada, Helmet e CORS.

## Configuração local
1. Instale Node.js 20 ou superior.
2. Copie `.env.example` para `.env`.
3. Preencha Client ID, Client Secret e API_KEY.
4. Cadastre na Twitch o redirect URL exatamente igual a `TWITCH_REDIRECT_URI`.
5. Execute `npm install` e `npm run dev`.
6. Abra `http://localhost:3000/auth/twitch` e autorize a conta.

## Endpoints
| Método | Rota | Uso |
|---|---|---|
| GET | /health | Verificar serviço |
| GET | /docs | Documentação básica |
| GET | /auth/twitch | Iniciar OAuth |
| GET | /auth/twitch/callback | Retorno OAuth |
| GET | /api/auth/status | Estado da conexão (API key) |
| POST | /api/clips | Criar clip (API key) |
| GET | /api/clips/:id | Consultar clip (API key) |

### Solicitar clip
```http
POST /api/clips
Authorization: Bearer SUA_API_KEY
Content-Type: application/json

{ "hasDelay": false }
```

A Twitch captura uma janela de até 90 segundos da transmissão e publica inicialmente até os últimos 30 segundos. O pedido é assíncrono; a resposta pode trazer ID e URL de edição. Use a rota do ID para confirmar quando o clip estiver disponível. Para ajustar título e trecho final, use o link de edição retornado pela Twitch.

## Segurança e limitações
- Nunca commite `.env`, Client Secret, tokens ou API Key.
- Nesta versão, os tokens ficam na memória do processo. Ao reiniciar, será necessário conectar novamente.
- Esta versão é de uso inicial/controlado: ainda não há banco de dados, gestão multiusuário nem rate limiting.
- GitHub guarda o código, mas não hospeda um servidor Node.js 24/7. Para disponibilizar a API continuamente será necessário um host Node.js.

## Documentação oficial
- https://dev.twitch.tv/docs/authentication/register-app
- https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/
- https://dev.twitch.tv/docs/api/clips/
