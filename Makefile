.PHONY: ci lint build dev test seo links
ci: install build lint
install:
	[ -f package.json ] && pnpm install --frozen-lockfile || true
build:
	[ -f package.json ] && pnpm run build || true
lint:
	[ -f package.json ] && pnpm run lint || true
seo:
	pnpm run build
	cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
	node scripts/seo-crawl.mjs
links:
	[ -x scripts/affiliate-validate.sh ] && scripts/affiliate-validate.sh || echo "No affiliate validator"

lighthouse:
	[ -x scripts/lighthouse.sh ] && scripts/lighthouse.sh || echo "No lighthouse script"
