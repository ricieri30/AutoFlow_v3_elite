# Deploy — AutoFlow v3 (Hostinger Docker Manager, método "Compose URL")

A `api` é **buildada pela própria Hostinger** a partir deste repositório — o mesmo
fluxo que já funcionou no WhatsApp Scheduler. **Não** precisa de GitHub Actions,
GHCR nem tornar pacote público.

## Pré-requisitos

- Repositório no GitHub com o `docker-compose.yml` **na raiz** (já está).
- Porta **4091** livre na VPS e nenhum container com nome `afv3_*` rodando
  (confira com `docker ps`).

## Passo a passo

1. **Suba este repositório no GitHub** (pode ser repo novo/zerado).
2. Painel Hostinger → **VPS → Gerenciador Docker → Compose → URL**.
3. Cole a **URL do `docker-compose.yml`** do seu repo, por exemplo:
   ```
   https://github.com/ricieri30/SEU-REPO/blob/main/docker-compose.yml
   ```
4. **Nome do projeto:** `autoflow_v3_elite` (único, não reutilize de outro projeto).
5. Clique **Implantar**. A Hostinger clona o repo, builda a `api` (Node 20 +
   TypeScript) e sobe `mongo` + `redis` + `api`.

## Validar

No **Terminal** da VPS:

```bash
docker ps                        # afv3_mongo, afv3_redis, afv3_api rodando
docker logs afv3_api | grep -i senha   # senha de admin gerada no 1o boot
curl -s http://localhost:4091/health   # {"ok":true,"mongo":true,"redis":true}
```

- **Login inicial:** email `admin@autoflow.local` + a senha que apareceu no log.
  Troque a senha após o primeiro acesso.
- O `afv3_mongo_init` aparece como **Exited (0)** — isso é esperado (ele só
  inicializa o replica set e encerra).

## Notas

- **Sem variáveis a configurar.** `JWT_SECRET` e a senha de admin são gerados e
  persistidos no volume `afv3_api_data` no primeiro boot.
- **Escopo atual:** sobe apenas a **API** (backend) + Mongo + Redis. As pastas
  `apps/web`, `apps/worker` e `apps/wa-gateway` são placeholders vazios — quando
  tiverem código, adiciona-se um Dockerfile e um serviço no compose para cada.
- **Porta 4091** é temporária para teste/health. Ajuste no `docker-compose.yml`
  se já estiver em uso por outro projeto.
- **Re-deploys preservam os dados** (Mongo, Redis e segredos ficam em volumes
  `afv3_*`).

## Se o build falhar na Hostinger

- Veja o log do deploy no painel. Erros comuns: porta 4091 ocupada (troque a porta)
  ou nome `afv3_*` em uso (pare o container antigo ou renomeie).
- O build local pode ser conferido com:
  ```bash
  npm ci && npm run build --workspace @autoflow/shared && npm run build --workspace @autoflow/api
  ```
