# This app's make targets. The shared ones come from the include, and
# `make help` lists them all. The block below is written by sync-tooling; add
# this app's own targets after it.
include node_modules/@blinkbitcoin/app-tooling/sync/app.mk

# app-tooling:start - the gates CI runs for this app, from the contract and its
# callers. sync-tooling rewrites these lines on every run.
check-code: check-types check-lint check-format check-unused check-spell ## The fast gates CI runs: types, lint, format, unused, spell
check: check-code check-docs check-licenses check-audit check-ci check-secrets ## Every static gate the check workflow runs
ci: check test-coverage test-scripts ## Everything CI runs except E2E
.PHONY: check-code check ci
# app-tooling:end
