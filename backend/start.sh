#!/bin/sh
set -e

# Ensure dependencies are installed when volume mounts overwrite node_modules
if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null)" ]; then
  echo "[start.sh] Installing dependencies..."
  npm ci || npm install
fi

# Generate Prisma client and apply migrations
npx prisma generate
npx prisma migrate deploy

# Start Nest in dev mode (watch)
npm run start:dev
