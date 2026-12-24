#!/bin/bash
set -e

# Match the workspace's pnpm 7 lockfile and CI.
npm install --global --no-audit --no-fund pnpm@7.33.7
test "$(pnpm --version)" = 7.33.7
