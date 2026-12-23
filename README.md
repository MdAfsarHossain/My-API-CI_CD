# My API CI/CD

[![CI/CD](https://github.com/MdAfsarHossain/My-API-CI_CD/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/MdAfsarHossain/My-API-CI_CD/actions/workflows/ci-cd.yml)

A small Express + TypeScript API with a complete CI/CD pipeline. Pull requests are linted, tested and built by GitHub Actions. Merges into `main` are deployed automatically to a Linux VPS over SSH and run with PM2.

## Tech stack

- Node.js 24, TypeScript, Express 5
- ESLint, Node.js built-in test runner
- GitHub Actions, PM2

## How the pipeline works

```
Pull request -> ci (install, lint, test, build)
Merge to main -> ci -> deploy (SSH, build, PM2 reload, health check)
```

The workflow is in `.github/workflows/ci-cd.yml`. The `deploy` job runs only on a push to `main`, and only if `ci` passes.

## API endpoints

| Method | Path      | Description     |
|--------|-----------|-----------------|
| GET    | `/`       | Welcome message |
| GET    | `/health` | Health check    |

## Run locally

```bash
git clone https://github.com/MdAfsarHossain/My-API-CI_CD.git
cd My-API-CI_CD
npm ci
npm run dev
```

The app runs on http://localhost:5555. Set `PORT` to change it. If you do, update the health check URL in the workflow too.

| Command         | Description                     |
|-----------------|---------------------------------|
| `npm run dev`   | Start in watch mode             |
| `npm run lint`  | Check code with ESLint          |
| `npm test`      | Run tests                       |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start`     | Run the compiled app            |

## Deployment setup

Replace `<SERVER_IP>` and `<USER>` with your own values.

### 1. Create a deploy key for GitHub Actions (your computer)

```bash
ssh-keygen -t ed25519 -f deploy_key -N ""
ssh-copy-id -i deploy_key.pub <USER>@<SERVER_IP>
ssh -i deploy_key <USER>@<SERVER_IP>   # should log in without a password
ssh-keyscan <SERVER_IP>                # save this output
```

Verify the server fingerprint before trusting it. Never commit `deploy_key`.

### 2. Prepare the VPS

Install Node.js 24 and Git, then PM2:

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt-get install -y nodejs git
npm install -g pm2
```

These commands are for Ubuntu/Debian, run as root. If other apps use this server, check them before changing the Node.js version.

### 3. Clone and start the app (VPS)

```bash
git clone https://github.com/MdAfsarHossain/My-API-CI_CD.git /var/www/My-API-CI_CD
cd /var/www/My-API-CI_CD
npm ci
npm run build
pm2 start dist/server.js --name my-api
pm2 save
pm2 startup   # run the command it prints, if any
curl http://localhost:5555/health
```

For a private repository, add a read-only deploy key from the VPS under **Settings -> Deploy keys** and clone over SSH.

### 4. Add GitHub secrets

**Settings -> Secrets and variables -> Actions**

| Secret            | Value                                   |
|-------------------|-----------------------------------------|
| `SSH_HOST`        | Server IP                               |
| `SSH_USER`        | SSH username                            |
| `SSH_KEY`         | Full content of `deploy_key`            |
| `SSH_KNOWN_HOSTS` | Key lines from the `ssh-keyscan` output |

### 5. Protect the main branch

**Settings -> Rules -> Rulesets -> New branch ruleset**

- Enforcement status: **Active**
- Target: **Include default branch**
- Restrict deletions and block force pushes
- Require a pull request before merging (0 approvals for a solo project)
- Require status checks to pass: add `ci`

## Daily workflow

1. Create or switch to a feature branch.
2. Run `npm run lint && npm test && npm run build`.
3. Push and open a pull request.
4. Merge when `ci` is green.
5. Check the `deploy` job in the **Actions** tab.

## Troubleshooting

| Error                           | What to check                             |
|---------------------------------|-------------------------------------------|
| `Permission denied (publickey)` | `SSH_KEY`, `SSH_USER`                     |
| `Host key verification failed`  | `SSH_KNOWN_HOSTS`, `SSH_HOST`             |
| `cd: ... No such file`          | Project path in the workflow              |
| Health check fails              | App port and `pm2 logs my-api`            |
| `npm` or `pm2` not found        | Installation, or `nvm` in non-login shell |

## Possible improvements

- Deploy with a non-root user
- Add Docker
- Add a staging environment
