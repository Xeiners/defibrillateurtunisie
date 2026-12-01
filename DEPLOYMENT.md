# Mise en ligne : Defibrillateur.TN

## 1. Vercel : le site public

1. Importer le dépôt GitHub dans Vercel. Le framework est détecté comme Vite ; la commande de build est `npm run build` et le dossier de sortie est `dist`.
2. Dans **Settings → Domains**, ajouter `defibrillateur.tn` et `www.defibrillateur.tn`.
3. Choisir `defibrillateur.tn` comme domaine principal et activer la redirection de `www` vers ce domaine.
4. Dans **Settings → Environment Variables**, ajouter pour Production, Preview et Development :

   ```text
   VITE_QUOTE_ENDPOINT=https://api.defibrillateur.tn/api/devis
   ```

5. Déployer. Le fichier `vercel.json` sert les adresses `/faq` et `/devis` comme une application Vite, avec les en-têtes adaptés au référencement.

## 2. DNS

Conserver le DNS chez votre registrar ou le gérer dans Vercel. Les valeurs précises affichées dans le tableau **Domains** de Vercel priment toujours sur celles-ci.

| Hôte | Type | Cible |
| --- | --- | --- |
| `@` | A | `76.76.21.21` |
| `www` | CNAME | valeur fournie par Vercel |
| `api` | A | `149.202.227.51` |

Le domaine principal va donc sur Vercel. Seul `api.defibrillateur.tn` arrive sur le VPS, où Caddy relaie les demandes de devis au service Node local.

## 3. VPS : Caddy et envoi des devis

Sur le VPS, placer le projet dans `/var/www/defibrillateurtunisie`, installer les dépendances du dossier `server`, puis renseigner `server/.env` à partir de `server/.env.example`. La variable suivante doit y rester présente :

```text
ALLOWED_ORIGINS=https://defibrillateur.tn,https://www.defibrillateur.tn
```

Démarrer le service Node sur `127.0.0.1:8787` avec systemd ou pm2. Installer ensuite le fichier [infra/Caddyfile](infra/Caddyfile) dans `/etc/caddy/Caddyfile`, puis vérifier et recharger :

```sh
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Laisser les ports 80 et 443 ouverts au pare-feu. Caddy demandera et renouvellera le certificat HTTPS de `api.defibrillateur.tn`.

## 4. Google

Après la propagation DNS et le déploiement :

1. Ajouter `https://defibrillateur.tn/` comme propriété de domaine dans Google Search Console.
2. Soumettre `https://defibrillateur.tn/sitemap.xml`.
3. Contrôler l’indexation de l’accueil et de `/faq` avec l’outil d’inspection d’URL.

Le site fournit déjà `robots.txt`, le sitemap, les balises canonical et Open Graph, les données structurées Organization/Service et le schéma FAQ.
