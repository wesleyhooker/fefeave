# Pause / destroy idle production (keep recipe, zero AWS spend)

FefeAve prod was provisioned but unused. Goal: **~$0 AWS cost** while keeping the rebuild recipe in git (`infra/*.tf`, `infra/prod.tfvars`, deploy docs).

## What to keep vs delete

| Keep (recipe) | Delete (running / billable) |
| ------------- | --------------------------- |
| Terraform in `infra/` | CloudFront, S3, Lambdas, API Gateway |
| `infra/prod.tfvars` (domain, Cognito IDs, ACM ARN) | Secrets Manager secrets (idle $) |
| Deploy workflows + docs | IAM deploy/runtime roles, alarms, budget, SNS |
| ACM cert (free) unless you opt out | Manual Cognito user pool |
| Cloudflare domain registration (yearly, not AWS) | Neon project (outside AWS) |

## Preferred: Terraform destroy (has local state)

On the machine that last ran `make apply-prod` (local `terraform.tfstate`):

```bash
make init
make destroy-prod          # asks for confirmation
```

Then:

1. Cognito: delete pool `us-west-2_pGDWIC7xK` (or `make destroy-prod-cli` with `--include-cognito`).
2. Neon console: delete the unused project.
3. Cloudflare (optional): remove apex/`www` records pointing at CloudFront.

## Without Terraform state: CLI cleanup

```bash
# Inventory only
./scripts/prod/destroy-idle-prod.sh

# Delete AWS resources + Cognito
./scripts/prod/destroy-idle-prod.sh --execute --include-cognito
```

Requires AWS credentials with admin (or broad delete) rights in account **356892335988**, region **us-west-2**. CloudFront/ACM APIs use **us-east-1** as needed.

After CLI destroy, **discard stale local prod state** on any laptop that still has it (`rm infra/terraform.tfstate*` / workspace files) so a future `apply` does not try to manage ghosts.

## Neon

Not in Terraform. Free tier auto-suspends compute, but delete the project if you want no Neon footprint:

- Console: https://console.neon.tech → project → Settings → Delete
- Or API with `NEON_API_KEY` (operator only)

## Rebuild later

1. `make plan-prod` → `make apply-prod`
2. Re-create Cognito (see [cognito-prod-bootstrap.md](cognito-prod-bootstrap.md)) or reuse IDs in tfvars if pool was kept
3. `put-secret-value` for Neon + frontend secrets ([prod-secrets.md](prod-secrets.md))
4. Package + deploy Lambdas (`workflow_dispatch` Backend/Frontend Deploy)
5. Cloudflare DNS back to CloudFront if removed

## Cost note

Leaving Secrets Manager + CloudFront “paused but present” still costs money. Full destroy is the path to ~$0 AWS for FefeAve.
