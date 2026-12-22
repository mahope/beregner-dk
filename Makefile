.PHONY: ci lint build dev test seo links
ci: install build lint
install:
	[ -f package.json ] && pnpm install --frozen-lockfile || true
build:
	[ -f package.json ] && pnpm run build || true
lint:
	[ -f package.json ] && pnpm run lint || true
seo:
	[ -x scripts/seo-check.sh ] && scripts/seo-check.sh || echo "No SEO script"
links:
	[ -x scripts/affiliate-validate.sh ] && scripts/affiliate-validate.sh || echo "No affiliate validator"

lighthouse:
	[ -x scripts/lighthouse.sh ] && scripts/lighthouse.sh || echo "No lighthouse script"
