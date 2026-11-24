#!/usr/bin/env bash
# Publica o site na VPS. SÓ NO LANÇAMENTO, rodado pelo dono (nenhum agente executa).
# Uso: VPS=deploy@<ip-da-vps> ./deploy/publicar.sh
# Faz: build de lançamento (falha se faltar algo) -> envia -> troca de pasta atômica -> valida e recarrega o Caddy.
# Voltar à versão anterior: ./deploy/publicar.sh --voltar
set -euo pipefail

: "${VPS:?Defina VPS=usuario@ip}"
SITES=/opt/caddy-sites
COMPOSE="docker compose -f /opt/assistente-java/docker-compose.yml"
CADDY_VALIDAR="$COMPOSE exec -T caddy caddy validate --config /etc/caddy/deploy/Caddyfile --adapter caddyfile"
CADDY_RECARREGAR="$COMPOSE exec -T caddy caddy reload --config /etc/caddy/deploy/Caddyfile --adapter caddyfile"

if [[ "${1:-}" == "--voltar" ]]; then
  ssh "$VPS" "set -e; cd $SITES; test -d deuretorno-anterior; mv deuretorno deuretorno-desfeito-\$(date +%Y%m%d%H%M%S); mv deuretorno-anterior deuretorno; echo 'Versão anterior no ar.'"
  exit 0
fi

cd "$(dirname "$0")/.."
npm ci
npm run build:lancamento
npm test

VERSAO=$(git rev-parse --short HEAD)$(git diff --quiet || echo "-sujo")
tar -czf /tmp/deuretorno-site.tgz -C dist .
scp /tmp/deuretorno-site.tgz deploy/deuretorno.caddy "$VPS:/tmp/"

ssh "$VPS" bash -s <<REMOTO
set -euo pipefail
cd $SITES
rm -rf deuretorno-novo && mkdir deuretorno-novo
tar -xzf /tmp/deuretorno-site.tgz -C deuretorno-novo
echo "$VERSAO" > deuretorno-novo/versao.txt
cp deuretorno.caddy deuretorno.caddy.anterior 2>/dev/null || true
cp /tmp/deuretorno.caddy deuretorno.caddy
if ! $CADDY_VALIDAR; then
  echo "Caddy inválido: desfazendo o .caddy."; mv deuretorno.caddy.anterior deuretorno.caddy 2>/dev/null || rm -f deuretorno.caddy; exit 1
fi
rm -rf deuretorno-anterior
[ -d deuretorno ] && mv deuretorno deuretorno-anterior
mv deuretorno-novo deuretorno
$CADDY_RECARREGAR
rm -f /tmp/deuretorno-site.tgz /tmp/deuretorno.caddy
echo "Publicado: $VERSAO"
REMOTO
