#!/usr/bin/env bash
# Destroy idle FefeAve AWS prod resources while keeping the Terraform recipe in git.
#
# Preferred when local terraform.tfstate is available:
#   make destroy-prod
#
# This script is for environments without Terraform state (Cloud Agent, fresh machine).
# It deletes known-named / tagged FefeAve prod resources in us-west-2 (+ CloudFront/ACM us-east-1).
#
# Usage:
#   ./scripts/prod/destroy-idle-prod.sh              # dry-run inventory
#   ./scripts/prod/destroy-idle-prod.sh --execute    # delete
#   ./scripts/prod/destroy-idle-prod.sh --execute --include-cognito
#   ./scripts/prod/destroy-idle-prod.sh --execute --include-acm
#
# Does NOT delete: Neon (outside AWS), Cloudflare domain registration, git recipe.
# ACM is free — omitted unless --include-acm. Cognito omitted unless --include-cognito.

set -euo pipefail

REGION="${AWS_DEFAULT_REGION:-us-west-2}"
ENV_NAME="prod"
PROJECT="fefeave"
EXECUTE=0
INCLUDE_COGNITO=0
INCLUDE_ACM=0
# From infra/prod.tfvars (manual Cognito; update if pool rotated).
COGNITO_USER_POOL_ID="${COGNITO_USER_POOL_ID:-us-west-2_pGDWIC7xK}"
ACM_CERTIFICATE_ARN="${ACM_CERTIFICATE_ARN:-arn:aws:acm:us-east-1:356892335988:certificate/8e668416-b1ed-453c-a383-a33ae0ad8d18}"

for arg in "$@"; do
  case "$arg" in
    --execute) EXECUTE=1 ;;
    --include-cognito) INCLUDE_COGNITO=1 ;;
    --include-acm) INCLUDE_ACM=1 ;;
    -h|--help)
      sed -n '2,20p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown arg: $arg" >&2
      exit 2
      ;;
  esac
done

need() { command -v "$1" >/dev/null || { echo "Missing dependency: $1" >&2; exit 1; }; }
need aws
need jq

echo "=== Caller identity ==="
aws sts get-caller-identity
echo "Region: $REGION  mode: $([[ $EXECUTE -eq 1 ]] && echo EXECUTE || echo DRY-RUN)"
echo

run() {
  if [[ $EXECUTE -eq 1 ]]; then
    echo "+ $*"
    "$@"
  else
    echo "[dry-run] $*"
  fi
}

empty_bucket() {
  local bucket="$1"
  if ! aws s3api head-bucket --bucket "$bucket" 2>/dev/null; then
    echo "S3 bucket absent: $bucket"
    return 0
  fi
  echo "Emptying s3://$bucket (including versions)"
  # Delete object versions + delete markers
  while true; do
    local page
    page="$(aws s3api list-object-versions --bucket "$bucket" --output json 2>/dev/null || echo '{}')"
    local payload
    payload="$(jq -c '{
      Objects: (
        [(.Versions // [])[] | {Key, VersionId}] +
        [(.DeleteMarkers // [])[] | {Key, VersionId}]
      ) | .[0:1000],
      Quiet: true
    }' <<<"$page")"
    local count
    count="$(jq '.Objects | length' <<<"$payload")"
    [[ "$count" -eq 0 ]] && break
    if [[ $EXECUTE -eq 1 ]]; then
      aws s3api delete-objects --bucket "$bucket" --delete "$payload" >/dev/null
    else
      echo "[dry-run] would delete $count object versions from $bucket"
      break
    fi
  done
  run aws s3 rb "s3://$bucket" --force
}

echo "=== Inventory (known names) ==="

LAMBDAS=(
  "fefeave-backend-${ENV_NAME}"
  "fefeave-frontend-server-${ENV_NAME}"
  "fefeave-frontend-image-${ENV_NAME}"
)
SECRETS=(
  "fefeave-backend-${ENV_NAME}-neon-database-url"
  "fefeave-frontend-${ENV_NAME}-auth-session-secret"
  "fefeave-frontend-${ENV_NAME}-cognito-client-secret"
)
IAM_ROLES=(
  "fefeave-backend-${ENV_NAME}"
  "fefeave-backend-lambda-${ENV_NAME}"
  "fefeave-frontend-server-lambda-${ENV_NAME}"
  "fefeave-frontend-image-lambda-${ENV_NAME}"
  "fefeave-backend-deploy-${ENV_NAME}"
  "fefeave-frontend-deploy-${ENV_NAME}"
)
LOG_GROUPS=(
  "/aws/lambda/fefeave-backend-${ENV_NAME}"
  "/aws/lambda/fefeave-frontend-server-${ENV_NAME}"
  "/aws/lambda/fefeave-frontend-image-${ENV_NAME}"
)
ALARMS=(
  "fefeave-backend-${ENV_NAME}-lambda-errors"
  "fefeave-frontend-server-${ENV_NAME}-lambda-errors"
  "fefeave-backend-${ENV_NAME}-lambda-throttles"
  "fefeave-backend-${ENV_NAME}-apigw-5xx"
)
BUCKETS=(
  "fefeave-frontend-${ENV_NAME}"
  "fefeave-attachments-${ENV_NAME}"
)

# --- CloudFront (comment match) ---
echo "--- CloudFront distributions ---"
CF_IDS=()
while IFS= read -r id; do
  [[ -n "$id" ]] && CF_IDS+=("$id")
done < <(aws cloudfront list-distributions --output json \
  | jq -r --arg c1 "fefeave-frontend-${ENV_NAME}" --arg c2 "fefeave-frontend-${ENV_NAME}-opennext" '
      (.DistributionList.Items // [])[]
      | select((.Comment // "") == $c1 or (.Comment // "") == $c2)
      | .Id
    ')
printf '  %s\n' "${CF_IDS[@]:-"(none)"}"

# --- API Gateway HTTP APIs ---
echo "--- API Gateway HTTP APIs ---"
API_IDS=()
while IFS= read -r id; do
  [[ -n "$id" ]] && API_IDS+=("$id")
done < <(aws apigatewayv2 get-apis --region "$REGION" --output json \
  | jq -r --arg n "fefeave-backend-${ENV_NAME}" '(.Items // [])[] | select(.Name == $n) | .ApiId')
printf '  %s\n' "${API_IDS[@]:-"(none)"}"

echo "--- Lambdas ---"
for fn in "${LAMBDAS[@]}"; do
  if aws lambda get-function --function-name "$fn" --region "$REGION" >/dev/null 2>&1; then
    echo "  present: $fn"
  else
    echo "  absent:  $fn"
  fi
done

echo "--- Secrets ---"
for s in "${SECRETS[@]}"; do
  if aws secretsmanager describe-secret --secret-id "$s" --region "$REGION" >/dev/null 2>&1; then
    echo "  present: $s"
  else
    echo "  absent:  $s"
  fi
done

echo "--- S3 ---"
for b in "${BUCKETS[@]}"; do
  if aws s3api head-bucket --bucket "$b" 2>/dev/null; then
    echo "  present: $b"
  else
    echo "  absent:  $b"
  fi
done

echo "--- Budget / SNS ---"
if aws budgets describe-budget --account-id "$(aws sts get-caller-identity --query Account --output text)" \
  --budget-name "fefeave-monthly-cost" >/dev/null 2>&1; then
  echo "  present: fefeave-monthly-cost"
else
  echo "  absent:  fefeave-monthly-cost"
fi
SNS_ARN="$(aws sns list-topics --region "$REGION" --output json \
  | jq -r --arg n "fefeave-alerts-${ENV_NAME}" '.Topics[]?.TopicArn | select(endswith(":" + $n))' | head -1 || true)"
echo "  SNS: ${SNS_ARN:-"(none)"}"

if [[ $INCLUDE_COGNITO -eq 1 ]]; then
  echo "--- Cognito pool $COGNITO_USER_POOL_ID ---"
  if aws cognito-idp describe-user-pool --user-pool-id "$COGNITO_USER_POOL_ID" --region "$REGION" >/dev/null 2>&1; then
    echo "  present"
  else
    echo "  absent"
  fi
fi

echo
echo "=== Destroy sequence ==="

# 1) Disable + delete CloudFront (slow)
for id in "${CF_IDS[@]:-}"; do
  [[ -z "${id:-}" ]] && continue
  echo "CloudFront $id"
  cfg="$(aws cloudfront get-distribution-config --id "$id" --output json)"
  etag="$(jq -r '.ETag' <<<"$cfg")"
  enabled="$(jq -r '.DistributionConfig.Enabled' <<<"$cfg")"
  if [[ "$enabled" == "true" ]]; then
    disabled="$(jq '.DistributionConfig | .Enabled = false | .Aliases = {Quantity:0, Items:[]} | {DistributionConfig: .}' <<<"$cfg")"
    if [[ $EXECUTE -eq 1 ]]; then
      aws cloudfront update-distribution --id "$id" --if-match "$etag" --cli-input-json "$disabled" >/dev/null
      echo "  waiting for Deployed (disabled)..."
      aws cloudfront wait distribution-deployed --id "$id"
      cfg="$(aws cloudfront get-distribution-config --id "$id" --output json)"
      etag="$(jq -r '.ETag' <<<"$cfg")"
    else
      echo "[dry-run] would disable distribution $id (and clear aliases)"
    fi
  fi
  run aws cloudfront delete-distribution --id "$id" --if-match "${etag:-dry-run}"
done

# 2) API Gateway
for id in "${API_IDS[@]:-}"; do
  [[ -z "${id:-}" ]] && continue
  run aws apigatewayv2 delete-api --api-id "$id" --region "$REGION"
done

# 3) Lambda function URLs + functions
for fn in "${LAMBDAS[@]}"; do
  if aws lambda get-function --function-name "$fn" --region "$REGION" >/dev/null 2>&1; then
    run aws lambda delete-function-url-config --function-name "$fn" --region "$REGION" 2>/dev/null || true
    run aws lambda delete-function --function-name "$fn" --region "$REGION"
  fi
done

# 4) Log groups
for lg in "${LOG_GROUPS[@]}"; do
  if aws logs describe-log-groups --log-group-name-prefix "$lg" --region "$REGION" --output json \
    | jq -e --arg n "$lg" '.logGroups[]? | select(.logGroupName == $n)' >/dev/null 2>&1; then
    run aws logs delete-log-group --log-group-name "$lg" --region "$REGION"
  fi
done

# 5) Alarms
for a in "${ALARMS[@]}"; do
  run aws cloudwatch delete-alarms --alarm-names "$a" --region "$REGION" 2>/dev/null || true
done

# 6) Secrets (force delete, no recovery window — idle unused prod)
for s in "${SECRETS[@]}"; do
  if aws secretsmanager describe-secret --secret-id "$s" --region "$REGION" >/dev/null 2>&1; then
    run aws secretsmanager delete-secret --secret-id "$s" --region "$REGION" --force-delete-without-recovery
  fi
done

# 7) S3
for b in "${BUCKETS[@]}"; do
  empty_bucket "$b"
done

# 8) Budget
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
if aws budgets describe-budget --account-id "$ACCOUNT_ID" --budget-name "fefeave-monthly-cost" >/dev/null 2>&1; then
  run aws budgets delete-budget --account-id "$ACCOUNT_ID" --budget-name "fefeave-monthly-cost"
fi

# 9) SNS topic
if [[ -n "${SNS_ARN:-}" ]]; then
  run aws sns delete-topic --topic-arn "$SNS_ARN" --region "$REGION"
fi

# 10) IAM roles (detach inline + managed, then delete)
delete_role() {
  local role="$1"
  if ! aws iam get-role --role-name "$role" >/dev/null 2>&1; then
    echo "IAM role absent: $role"
    return 0
  fi
  local pol
  while IFS= read -r pol; do
    [[ -z "$pol" ]] && continue
    run aws iam detach-role-policy --role-name "$role" --policy-arn "$pol"
  done < <(aws iam list-attached-role-policies --role-name "$role" --output json | jq -r '.AttachedPolicies[].PolicyArn')
  while IFS= read -r pol; do
    [[ -z "$pol" ]] && continue
    run aws iam delete-role-policy --role-name "$role" --policy-name "$pol"
  done < <(aws iam list-role-policies --role-name "$role" --output json | jq -r '.PolicyNames[]')
  run aws iam delete-role --role-name "$role"
}

for role in "${IAM_ROLES[@]}"; do
  delete_role "$role"
done

# 11) CloudFront OACs (best-effort by name)
echo "--- CloudFront OACs ---"
while IFS= read -r oid; do
  [[ -z "$oid" ]] && continue
  run aws cloudfront delete-origin-access-control --id "$oid"
done < <(aws cloudfront list-origin-access-controls --output json \
  | jq -r --arg e "$ENV_NAME" '
      (.OriginAccessControlList.Items // [])[]
      | select(.Name | contains("fefeave") and contains($e))
      | .Id
    ' 2>/dev/null || true)

# 12) Cognito (optional)
if [[ $INCLUDE_COGNITO -eq 1 ]]; then
  if aws cognito-idp describe-user-pool --user-pool-id "$COGNITO_USER_POOL_ID" --region "$REGION" >/dev/null 2>&1; then
    # Delete domain first if present
    DOMAIN="$(aws cognito-idp describe-user-pool --user-pool-id "$COGNITO_USER_POOL_ID" --region "$REGION" --output json \
      | jq -r '.UserPool.Domain // empty')"
    if [[ -n "$DOMAIN" ]]; then
      run aws cognito-idp delete-user-pool-domain --domain "$DOMAIN" --user-pool-id "$COGNITO_USER_POOL_ID" --region "$REGION"
    fi
    run aws cognito-idp delete-user-pool --user-pool-id "$COGNITO_USER_POOL_ID" --region "$REGION"
  fi
fi

# 13) ACM (optional; free — usually keep for rebuild)
if [[ $INCLUDE_ACM -eq 1 ]]; then
  run aws acm delete-certificate --certificate-arn "$ACM_CERTIFICATE_ARN" --region us-east-1
fi

echo
echo "=== Done ==="
if [[ $EXECUTE -eq 0 ]]; then
  echo "Dry-run only. Re-run with --execute --include-cognito to delete."
  echo "Neon is outside AWS — delete the project in the Neon console or with NEON_API_KEY."
  echo "Cloudflare: optional — remove apex/www DNS to CloudFront; domain registration is yearly, not AWS."
else
  echo "AWS cleanup requested. Re-run without --execute to verify absences."
  echo "Discard stale local terraform.tfstate for prod (or terraform state rm / workspace delete)."
  echo "Still manual if not automated: Neon project; Cloudflare DNS records."
fi
