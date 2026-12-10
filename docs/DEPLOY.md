# Deploying to Whogohost

The site runs on one Linux server as three Docker containers: PostgreSQL, the API, and Caddy,
which serves the website over HTTPS (it gets and renews free Let's Encrypt certificates itself)
and forwards `/api` and `/uploads` to the API.

## What to buy

A **Whogohost VPS** (Linux / Ubuntu 24.04), not shared cPanel hosting: the API is a long-running
Node.js process and needs PostgreSQL. 2 GB of RAM is comfortable (1 GB works with swap; building
the images is the heaviest moment). You also need the domain, with DNS you can edit.

## 1. Point the domain at the server

In Whogohost's DNS manager for your domain, add:

| Type | Name  | Value                |
| ---- | ----- | -------------------- |
| A    | `@`   | the VPS's IP address |
| A    | `www` | the VPS's IP address |

Wait until `ping your-domain.com` answers from that IP (minutes to a few hours). Caddy can only
get the HTTPS certificate once this works.

## 2. Prepare the server (once)

Sign in with SSH, then:

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh        # Docker's official install script
sudo usermod -aG docker $USER                      # sign out and back in after this
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
```

Only ports 22, 80 and 443 are open; the database is never reachable from outside.

## 3. Get the code and settings

```bash
git clone <your repository URL> nigmaworks && cd nigmaworks
cp infra/production.env.example infra/production.env && chmod 600 infra/production.env
nano infra/production.env
```

Fill in `SITE_DOMAIN` and `ACME_EMAIL`. Generate `POSTGRES_PASSWORD`, `JWT_SECRET` and
`IP_HASH_SALT`, a different one for each, with `openssl rand -base64 48`. Add the email settings
(below). The API refuses to start in production if any required value is missing or weak.

## 4. Start it

```bash
docker compose -f infra/docker-compose.prod.yml --env-file infra/production.env up -d --build
```

The first build takes a few minutes. The API applies database migrations every time it starts.
Then load the starting content (team, services, settings) once:

```bash
docker compose -f infra/docker-compose.prod.yml --env-file infra/production.env exec api npx prisma db seed
```

And create your admin account (you choose the password; it isn't shown as you type):

```bash
docker compose -f infra/docker-compose.prod.yml --env-file infra/production.env exec api npx tsx scripts/create-admin.ts --email nigmalabstech@gmail.com
```

Open `https://your-domain.com` and `https://your-domain.com/admin`.

## Email

Contact-form messages are always saved in the admin inbox. To also have them emailed (and send
the visitor an automatic reply), fill in the `SMTP_*` settings with one of:

- **A mailbox on your domain** from Whogohost's email hosting (recommended: better delivery).
  Use the SMTP server, port and login Whogohost gives you; set `MAIL_FROM` to that address.
  In DNS, add the SPF and DKIM records Whogohost provides, plus a DMARC record such as
  `TXT _dmarc "v=DMARC1; p=none; rua=mailto:nigmalabstech@gmail.com"`.
- **Gmail**: turn on 2-step verification for nigmalabstech@gmail.com, create an
  [app password](https://myaccount.google.com/apppasswords), and use `SMTP_HOST=smtp.gmail.com`,
  `SMTP_PORT=587`, `SMTP_USER=nigmalabstech@gmail.com`, `SMTP_PASS=<the app password>`,
  `MAIL_FROM="NigmaWorks <nigmalabstech@gmail.com>"`.

After changing settings: `docker compose ... up -d` (same command as step 4, without `--build`).

## Backups

`infra/backup.sh` saves the database and uploaded photos to `/var/backups/nigmaworks` and keeps
7 days. Run it nightly at 02:30:

```bash
sudo mkdir -p /var/backups/nigmaworks && sudo chown $USER /var/backups/nigmaworks
(crontab -l 2>/dev/null; echo "30 2 * * * $HOME/nigmaworks/infra/backup.sh >> $HOME/backup.log 2>&1") | crontab -
```

A backup on the same server doesn't survive losing the server: also copy that folder somewhere
else regularly (another machine with `rsync`, or cloud storage).

To restore the database from a backup file:

```bash
docker compose -f infra/docker-compose.prod.yml --env-file infra/production.env exec -T postgres \
  pg_restore -U nigmaworks -d nigmaworks --clean --if-exists < /var/backups/nigmaworks/db_<date>.dump
```

## Updating the site

```bash
cd ~/nigmaworks && git pull
docker compose -f infra/docker-compose.prod.yml --env-file infra/production.env up -d --build
docker image prune -f
```

## Useful commands

```bash
C="docker compose -f infra/docker-compose.prod.yml --env-file infra/production.env"
$C ps                 # what's running
$C logs -f api        # API logs (email failures show here and in the admin inbox)
$C logs -f web        # Caddy logs (certificate problems show here)
$C restart api
```
