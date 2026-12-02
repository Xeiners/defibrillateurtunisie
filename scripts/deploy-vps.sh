#!/usr/bin/env bash

# Déploie la branche main dans Docker. Caddy reste sur l'hôte : il gère le TLS
# et relaie vers les ports locaux des conteneurs. À lancer sans sudo ; le script
# ne l'utilise que pour Docker et l'arrêt de l'ancien service systemd.

set -Eeuo pipefail

readonly SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly PROJECT_DIR="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
readonly BRANCH="main"
readonly API_SERVICE="defibrillateur-devis"

cd "$PROJECT_DIR"

# Évite que deux sessions SSH construisent l'image en même temps.
exec 9>/tmp/defibrillateur-deploy.lock
if ! flock -n 9; then
  echo "Un déploiement est déjà en cours. Réessaie dans quelques instants." >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Le dépôt VPS contient des modifications locales. Déploiement annulé pour ne rien écraser." >&2
  exit 1
fi

echo "→ Récupération de origin/${BRANCH}"
git fetch --prune origin "$BRANCH"
git pull --ff-only origin "$BRANCH"

if ! sudo docker compose version >/dev/null 2>&1; then
  echo "Docker Compose n'est pas installé. Voir DEPLOYMENT.md pour l'installation initiale." >&2
  exit 1
fi

# Migration effectuée une seule fois lors du premier déploiement Docker. Le
# port 8787 est ensuite réservé au conteneur API, toujours accessible seulement
# depuis Caddy via localhost.
if sudo systemctl is-active --quiet "$API_SERVICE"; then
  echo "→ Arrêt de l'ancien service API systemd"
  sudo systemctl disable --now "$API_SERVICE"
fi

echo "→ Construction et démarrage des conteneurs"
sudo docker compose up -d --build --remove-orphans

echo "→ Vérification des services"
curl --fail --silent --show-error http://127.0.0.1:8080/ >/dev/null
curl --fail --silent --show-error http://127.0.0.1:8787/api/devis/sante >/dev/null

commit="$(git rev-parse --short HEAD)"
echo "✓ Déploiement terminé : ${commit}"
echo "  https://defibrillateur.tn"
