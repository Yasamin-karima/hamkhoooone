#!/bin/sh
set -e

CALLER_SONAR_HOST_URL="${SONAR_HOST_URL:-}"
CALLER_SONAR_TOKEN="${SONAR_TOKEN:-}"

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

if [ -n "${CALLER_SONAR_HOST_URL}" ]; then
  SONAR_HOST_URL="${CALLER_SONAR_HOST_URL}"
fi

if [ -n "${CALLER_SONAR_TOKEN}" ]; then
  SONAR_TOKEN="${CALLER_SONAR_TOKEN}"
fi

if [ -z "${SONAR_TOKEN}" ]; then
  echo "SONAR_TOKEN is required. Export it or set it in .env before running the scanner."
  exit 1
fi

docker compose --profile sonar run --rm sonar-scanner
