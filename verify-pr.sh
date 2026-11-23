#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> [1/4] Verificando dataforged (paridade estrutural e tradução)..."
cd "$ROOT_DIR/dataforged"
npm test
npm run test:translation

echo "==> [2/4] Verificando paridade de chaves i18n do stargazer..."
cd "$ROOT_DIR/stargazer"
npm run test:i18n

echo "==> [3/4] Rodando ESLint no stargazer..."
npm run lint

echo "==> [4/4] Rodando TypeScript (tsc --noEmit) no stargazer..."
npx tsc --noEmit

echo ""
echo "PASS: Todas as verificações locais foram concluídas com sucesso!"

