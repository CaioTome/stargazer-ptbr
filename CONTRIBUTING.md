# Guia de Contribuição

Obrigado por querer contribuir com o **Starforged Solo RPG (PT-BR & Multi-Idioma)**!  
Para manter o repositório organizado, seguro e fácil de revisar, siga estas diretrizes antes de abrir um Pull Request.

---

## Regras Gerais

1. **Um objetivo por Pull Request:** evite misturar correções de bug, traduções e novas funcionalidades no mesmo PR. PRs menores e focados são revisados e aprovados muito mais rápido.
2. **Preserve a compatibilidade:**
   - **Nunca altere `$id`s** ou chaves estruturais em `dataforged/` (apenas textos exibidos ao jogador).
   - **Não quebre saves existentes no `IndexedDB` (`StargazerDB`):** novos campos em `IConfig` ou `ICampaign` devem ser opcionais e tratados com fallback seguro.
   - **Mantenha os arquivos de idioma sincronizados:** qualquer chave adicionada em `stargazer/src/i18n/en-US.ts` deve existir também em `stargazer/src/i18n/pt-BR.ts` (e vice-versa).
3. **Sem lixo no commit:** não envie `node_modules/`, arquivos temporários, logs, ou alterações não relacionadas ao seu PR.
4. **Não altere workflows de deploy (`.github/workflows/`)** sem alinhar antes em uma Issue.

---

## Padrão de Commits

Use mensagens claras e descritivas seguindo **Conventional Commits** (em português ou inglês):

- `feat(stargazer): ...` — nova funcionalidade
- `fix(legacy): ...` — correção de bug
- `i18n(pt-BR): ...` — melhorias ou correções de tradução
- `docs: ...` — documentação (`README.md`, `CONTRIBUTING.md`, etc.)
- `chore: ...` — manutenção, scripts, organização

---

## Verificação Local Obrigatória antes do PR

Antes de abrir o Pull Request, execute o script de validação na raiz do repositório:

```bash
./verify-pr.sh
```

Ele verifica automaticamente:
- Paridade estrutural e cobertura de tradução no `dataforged/` (`npm test` e `npm run test:translation`)
- Paridade de chaves i18n no `stargazer/` (`npm run test:i18n`)
- Lint e tipagem TypeScript no `stargazer/` (`npm run lint` e `npx tsc --noEmit`)

---

## Fluxo para Contribuidores

1. Faça um **fork** do repositório (`CaioTome/starforged`).
2. Crie uma branch a partir da `main`: `git checkout -b feat/minha-melhoria`.
3. Faça suas alterações com commits limpos e focados.
4. Rode `./verify-pr.sh` e confirme que tudo passou.
5. Abra o **Pull Request** preenchendo o template completo.

---

## Fluxo de Revisão (Mantenedor)

Para revisar um PR localmente com segurança antes de aprovar e fazer merge:

```bash
# Baixar o PR localmente sem alterar sua main
gh pr checkout <NUMERO_DO_PR>

# Inspecionar o diff e rodar os validadores
git diff main
./verify-pr.sh
```

