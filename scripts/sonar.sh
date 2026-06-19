#!/bin/sh
set -e

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

if [ -z "${SONAR_TOKEN}" ]; then
  echo "SONAR_TOKEN is required. Export it or set it in .env before running the scanner."
  exit 1
fi

docker compose --profile sonar run --rm sonar-scanner
