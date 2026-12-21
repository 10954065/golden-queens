#!/bin/sh
# Vercel build command (see vercel.json).
#
# Production builds bring the database schema up to date before building, so a
# new version never serves code that expects tables or columns the database does
# not have yet. If a migration fails, the build fails and Vercel keeps serving
# the previous deployment. Preview builds never touch the database, because a
# preview may share the production database.
set -eu

if [ "${VERCEL_ENV:-}" = "production" ] && [ -n "${DATABASE_URL:-}" ]; then
  # The migration lock is a session-level advisory lock, which a transaction
  # pooler (Neon's default DATABASE_URL) cannot hold: use the direct connection.
  DIRECT_URL="${DATABASE_URL_UNPOOLED:-$DATABASE_URL}"
  DATABASE_URL="$DIRECT_URL" npm run db:migrate
  DATABASE_URL="$DIRECT_URL" npm run db:seed
else
  echo "Skipping database migrations: they run only on production builds with DATABASE_URL set."
fi

npm run build
