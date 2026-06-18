# AutoFlow v2

Plataforma de automacao de mensagens de WhatsApp (uso interno/comercial).
Reconstrucao do zero a partir do blueprint, em monorepo, otimizada para
escalar depois sem refatorar.

## Decisoes de infraestrutura (deste deploy)

- **Deploy:** Hostinger Docker Manager, lendo o `docker-compose.yml` da raiz do repo.
- **Rede:** IP:porta, **sem TLS** por enquanto.
  - Expostos no host: `api` (4000) e `web` (4080).
  - **Internos** (sem porta no host): `mongo`, `redis`, `wa-gateway`.
- **Auth:** JWT como `Bearer` no header (cookie `Secure` exige HTTPS).
  `AUTH_STRATEGY` no `.env` permite migrar para cookie quando houver TLS.
- **Aviso de seguranca:** sobre HTTP puro, token e mensagens trafegam em
  texto claro. Antes de expor a usuarios reais, ligar TLS
  (Cloudflare Tunnel gratis, ou DuckDNS + Caddy).

## Arquitetura (resumo)

3 processos independentes + data stores:

- `api` — stateless, escala horizontal. So le/escreve Mongo e enfileira no Redis.
- `worker` — consome filas BullMQ (recorrentes + esteira). Idempotente.
- `wa-gateway` — servico isolado, mantem UMA sessao Baileys persistente.
- `mongo` (replica set p/ transacoes) · `redis` (fila + cache).

## Estrutura do repositorio

```
autoflow/
├── apps/
│   ├── api/          # Express + Mongoose + rotas
│   ├── worker/       # consumers BullMQ
│   ├── wa-gateway/   # Baileys, sessao persistente
│   └── web/          # React + Vite (SPA)
├── packages/
│   ├── shared/       # modelos Mongoose + schemas Zod + tipos (fonte da verdade)
│   └── config/       # tsconfig base
├── docker-compose.yml
├── .env.example
└── README.md
```

## Setup local

```bash
cp .env.example .env      # e preencha
npm install               # gera/atualiza package-lock.json (commitar!)
npm run typecheck
npm run lint
```

## Ordem de construcao (status)

- [x] Fase 1 — Monorepo + tooling
- [ ] Fase 2 — packages/shared (modelos Mongoose + Zod + tipos)
- [~] Fase 3 — apps/api: auth+JWT, middlewares (helmet/rate-limit/Zod/error), Template+Recurring CRUD. Faltam: AutoReply, Pipeline, Subscription, Audit, Dashboard.
- [ ] Fase 4 — apps/wa-gateway (Baileys, /send /status /qr, idempotencia)
- [ ] Fase 5 — apps/worker (recorrente c/ slot+quiet hours+throttle, esteira)
- [ ] Fase 6 — apps/web (auth -> layout -> dashboard -> CRUD -> WhatsApp)
- [~] Fase 7 — Docker: imagem da api no GHCR via GitHub Actions; compose so puxa (Compose URL). mongo replica set + init inline, segredo zero-config. Ver DEPLOY.md.
- [ ] Fase 8 — README final + runbook
