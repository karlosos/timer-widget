#!/bin/bash
# Publishes site/dist as the live Netlify site and waits until it is up.
# Needs NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID.
set -euo pipefail
cd "$(dirname "$0")/../site/dist"
if [ -z "${NETLIFY_AUTH_TOKEN:-}" ] || [ -z "${NETLIFY_SITE_ID:-}" ]; then
  echo "::error::Add the repository secrets NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID to deploy."
  exit 1
fi
api=https://api.netlify.com/api/v1
auth="Authorization: Bearer $NETLIFY_AUTH_TOKEN"
work=$(mktemp -d)
zip -qr "$work/site.zip" .
id=$(curl -fsS --max-time 120 -H "$auth" -H "Content-Type: application/zip" \
  --data-binary "@$work/site.zip" "$api/sites/$NETLIFY_SITE_ID/deploys" | jq -r .id)
for _ in $(seq 60); do
  deploy=$(curl -fsS --max-time 20 --retry 3 -H "$auth" "$api/deploys/$id")
  case $(jq -r .state <<<"$deploy") in
    ready) echo "Live at $(jq -r .ssl_url <<<"$deploy")"; exit 0 ;;
    error) echo "::error::Netlify: $(jq -r .error_message <<<"$deploy")"; exit 1 ;;
  esac
  sleep 2
done
echo "::error::Netlify did not finish deploy $id in two minutes."
exit 1
