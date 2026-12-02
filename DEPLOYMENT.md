# Mise en ligne : Defibrillateur.TN

## Architecture

Le projet est conteneurisé avec Docker Compose :

- `frontend` construit l’application Vite et la sert sur `127.0.0.1:8080` ;
- `api` exécute le service de devis sur `127.0.0.1:8787` ;
- Caddy reste installé sur le VPS : il gère les domaines, HTTPS et relaie les
  requêtes vers ces deux ports locaux.

Cette séparation réserve Caddy pour accueillir plus tard `cardiolife.tn` sans
modifier les conteneurs de Defibrillateur.TN.

## DNS

| Hôte | Type | Cible |
| --- | --- | --- |
| `@` | A | `149.202.227.51` |
| `www` | CNAME ou A | `defibrillateur.tn` ou `149.202.227.51` |
| `api` | A | `149.202.227.51` |

## Installation Docker initiale sur Ubuntu

```sh
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo docker compose version
```

Le fichier `server/.env` reste uniquement sur le VPS et n’est jamais intégré à
l’image Docker. Il fournit les variables SMTP et `ALLOWED_ORIGINS` à l’API.

## Premier déploiement Docker

1. Copier [infra/Caddyfile](infra/Caddyfile) vers `/etc/caddy/Caddyfile`.
2. Valider et recharger Caddy :

   ```sh
   sudo caddy validate --config /etc/caddy/Caddyfile
   sudo systemctl reload caddy
   ```

3. Lancer le déploiement :

   ```sh
   cd ~/apps/defibrillateurtunisie
   bash scripts/deploy-vps.sh
   ```

Le script coupe automatiquement l’ancien service systemd
`defibrillateur-devis` lors de cette première migration, puis démarre les deux
conteneurs.

## Déploiements ultérieurs

Après chaque push vers GitHub, connecter au VPS puis lancer :

```sh
cd ~/apps/defibrillateurtunisie
bash scripts/deploy-vps.sh
```

Le script récupère `main`, reconstruit les images, redémarre les conteneurs et
vérifie le front et l’API. Il annule le déploiement si le dépôt VPS contient des
modifications locales ou si un autre déploiement est déjà en cours.

## Commandes utiles

```sh
sudo docker compose ps
sudo docker compose logs -f
sudo docker compose down
```

## Google

1. Ajouter `https://defibrillateur.tn/` comme propriété dans Google Search Console.
2. Soumettre `https://defibrillateur.tn/sitemap.xml`.
3. Contrôler l’indexation de l’accueil et de `/faq` avec l’outil d’inspection d’URL.

Le site fournit `robots.txt`, un sitemap, les balises canonical et Open Graph,
ainsi que des données structurées Organization, Service et FAQ.
