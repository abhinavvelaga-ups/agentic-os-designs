#!/usr/bin/env bash
# Copy the shared content and scroll core into each design, so each folder deploys on its own.
cd "$(dirname "$0")"
for d in strata field movement; do cp _shared/content.js _shared/core.js "$d/js/"; done
echo synced
