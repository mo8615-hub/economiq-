#!/bin/sh
# Vercel build: apply database migrations on PRODUCTION deploys only, then build.
# Preview deploys never touch the production database.
set -e
if [ "$VERCEL_ENV" = "production" ]; then
  if [ -n "$DATABASE_URL_UNPOOLED$DATABASE_URL" ]; then
    echo "Applying database migrations…"
    npx drizzle-kit migrate
  else
    echo "WARNING: no DATABASE_URL set yet - skipping migrations. Connect a Neon database, then redeploy."
  fi
fi
npx next build
