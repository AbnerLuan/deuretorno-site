#!/usr/bin/env bash
# Publica o site na VPS.
# Uso: VPS=deploy@<ip-da-vps> ./deploy/publicar.sh            (lançamento: exige config completa)
#      VPS=deploy@<ip-da-vps> ./deploy/publicar.sh --previa   (antes do lançamento: noindex, sem a trava)
# Faz: build de lançamento (falha se faltar algo) -> envia -> troca de pasta atômica -> valida e recarrega o Caddy.
# Voltar à versão anterior: ./deploy/publicar.sh --voltar
set -euo pipefail

: "${VPS:?Defina VPS=usuario@ip}"
SITES=/opt/caddy-sites
# Mesmo comando do assistente-java (deploy/vps/comum.sh): globais antes do subcomando.
COMPOSE="docker compose --project-directory /opt/assistente-java --file /opt/assistente-java/deploy/vps/docker-compose.yml"
CADDY_VALIDAR="$COMPOSE exec -T caddy caddy validate --config /etc/caddy/deploy/Caddyfile --adapter caddyfile </dev/null"
CADDY_RECARREGAR="$COMPOSE exec -T caddy caddy reload --config /etc/caddy/deploy/Caddyfile --adapter caddyfile </dev/null"

if [[ "${1:-}" == "--voltar" ]]; then
  # O script remoto vai pela entrada padrão; "</dev/null" impede o docker de consumir o resto dele.
  ssh "$VPS" bash -s <<VOLTAR
set -euo pipefail
cd $SITES
test -d deuretorno-anterior
mv deuretorno deuretorno-desfeito-\$(date +%Y%m%d%H%M%S)
mv deuretorno-anterior deuretorno
if [ -f deuretorno.caddy.anterior ]; then
  cp deuretorno.caddy deuretorno.caddy.desfeito
  cp deuretorno.caddy.anterior deuretorno.caddy
  $CADDY_VALIDAR || { cp deuretorno.caddy.desfeito deuretorno.caddy; echo "Caddy anterior inválido: mantido o atual."; }
fi
$CADDY_RECARREGAR
echo 'Versão anterior no ar.'
VOLTAR
  exit 0
fi

cd "$(dirname "$0")/.."
npm ci
if [[ "${1:-}" == "--previa" ]]; then
  # Prévia antes do lançamento (decisão do dono, 23/11): no ar só por link, fora do Google.
  npm run build
  grep -q 'content="noindex, nofollow"' dist/estetica/index.html || { echo "Prévia precisa de noindex (site.indexar = false)."; exit 1; }
  grep -q 'Disallow: /' dist/robots.txt || { echo "Prévia precisa do robots.txt bloqueando."; exit 1; }
else
  npm run build:lancamento
fi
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
