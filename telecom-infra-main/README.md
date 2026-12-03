# telecom-infra

Infrastructure-as-code for the Telecom Complaint Intelligence & Automated Resolution Assistant — provisions cloud resources (VPC, database, compute, networking) and deploys the pre-built images from `telecom-frontend`, `telecom-backend`, and `telecom-ai-service`. Cloud deployment is optional for this project — everything can run locally via Docker Compose in each app repo. This repo is only needed when someone actually wants to deploy.

---

## 📁 Folder Structure

```
telecom-infra/
├── terraform/
│   ├── modules/       # reusable resource definitions (VPC, DB, compute, load balancer)
│   └── envs/
│       └── dev/         # environment config that consumes the modules
├── k8s/                # Kubernetes manifests (only if using k8s for orchestration)
├── ci-templates/          # reusable GitHub Actions workflow templates for other repos
└── .github/
    └── workflows/           # CI for this repo (terraform fmt/validate/plan)
```

**Rule of thumb — where code goes:**
| Type of code | Folder |
|---|---|
| New reusable resource (e.g. new DB module) | `terraform/modules/` |
| Environment-specific values (region, instance size, env vars) | `terraform/envs/dev/` |
| Kubernetes deployment/service YAML | `k8s/` (only if applicable) |
| Shared CI workflow used across app repos | `ci-templates/` |
| This repo's own CI (validate/plan on PR) | `.github/workflows/` |

**Important:** this repo never contains frontend/backend/AI source code. Each app repo builds and pushes its own Docker image to a registry; this repo only references image tags and provisions the environment those images run in.

---

## Branching Strategy

```
main        → production-ready, protected, deploy-only
  └── dev   → integration branch, all changes merge here first
       ├── feature/<yourname>-<short-feature-desc>
       ├── fix/<yourname>-<short-bug-desc>-<issue-number>
       └── chore/<yourname>-<short-task-desc>
```

| Type | Format | Example |
|---|---|---|
| New feature | `feature/<name>-<feature>` | `feature/dev-add-rds-module` |
| Bug fix | `fix/<name>-<feature>-<issue-number>` | `fix/dev-vpc-cidr-conflict-9` |
| Refactor / cleanup | `chore/<name>-<task>` | `chore/dev-module-cleanup` |
| Hotfix (urgent, off main) | `hotfix/<name>-<issue>` | `hotfix/dev-broken-apply` |

**Rules:**
- Never commit directly to `main` or `dev` — always via Pull Request.
- Branch off `dev`, not `main`.
- One branch = one change (e.g. one module, one env update).
- **Do not delete branches after merge** — this is a hackathon; branch history showcases contribution. Merge via PR, keep the branch.
- Keep PR descriptions detailed (what resource changed, why, plan output) for the same reason.
- **Never commit `.tfstate`, `.tfvars` with secrets, or `.terraform/` directory** — these go in `.gitignore`. Secrets are referenced via a secrets manager (AWS Secrets Manager/SSM), not stored in this repo.

### Flow

```
1. git checkout dev
2. git pull origin dev
3. git checkout -b feature/<name>-<feature>
4. ... edit terraform, run plan locally ...
5. git push origin feature/<name>-<feature>
6. Open PR: feature/<name>-<feature> → dev (include `terraform plan` output in PR description)
7. Get 1 review approval + CI passing (fmt/validate/plan)
8. Merge (branch stays, not deleted)
9. Someone with apply access runs `terraform apply` manually or via approved CI job
10. Periodically: dev → main (when stable, via PR)
```

## 🛠️ Installing `terraform` (if not present)

You must install Terraform before setting up the project:

- **macOS/Linux**:
  ```bash
  # Via Homebrew (macOS):
  brew tap hashicorp/tap
  brew install hashicorp/tap/terraform
  ```
- **Windows**:
  ```powershell
  # Via winget:
  winget install HashiCorp.Terraform
  ```

*Restart your terminal after installation.*

---

## 💻 Commands (run from `terraform/envs/dev/`)

```bash
# initialize terraform (downloads providers, sets up backend)
terraform init

# check formatting
terraform fmt -check

# validate syntax
terraform validate

# preview changes — ALWAYS run before apply
terraform plan

# apply changes — only after review, only by someone with access
terraform apply

# destroy resources (use with caution, only in dev)
terraform destroy
```

> Commands run from inside `terraform/envs/dev/`, not the repo root — that's where the environment-specific config lives that ties the modules together.

---

## Before You Start Working (after `git pull`)

- [ ] Confirm you're on the correct branch (`git branch`)
- [ ] Pulled latest `dev`: `git pull origin dev`
- [ ] `terraform init` — re-run if modules or backend config changed since last pull
- [ ] Confirm you have valid cloud credentials configured locally (AWS CLI / env vars) — never hardcode these in files
- [ ] Check with the team before touching shared state — infra changes affect everyone if applied
- [ ] Check open PRs/issues board — avoid two people modifying the same module at once

---

## Before You Push

- [ ] `terraform fmt` — formatting is clean
- [ ] `terraform validate` — no syntax errors
- [ ] `terraform plan` run locally — reviewed the output, no unexpected resource destruction
- [ ] No `.tfstate`, `.tfvars`, or `.terraform/` accidentally staged (`git status` check)
- [ ] No hardcoded secrets, keys, or credentials anywhere in `.tf` files
- [ ] Paste the `terraform plan` output into the PR description so reviewers can see the actual change before approving
- [ ] Branch up to date with latest `dev` — resolve conflicts locally
- [ ] PR description filled: what changed, why, plan output, linked issue number
- [ ] Confirm with whoever owns cloud access before merging anything that will trigger `apply`

---

## Commit Message Convention

```
feat: add RDS module for postgres
fix: resolve VPC CIDR overlap (#9)
chore: clean up unused variables in dev env
refactor: split networking into its own module
docs: update README setup steps
```

Format: `<type>: <short description>` — one line, present tense, no trailing period.
