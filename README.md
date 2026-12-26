# Starforged Solo RPG (PT-BR & Multi-Idioma)

> ⚠️ **AVISO DE MIGRAÇÃO:** Este repositório foi migrado para o **[Worldforged](https://caiotome.github.io/worldforged/)** ([CaioTome/worldforged](https://github.com/CaioTome/worldforged)).
> No **final de janeiro de 2027**, este repositório e este site serão **deletados definitivamente** para que apenas o Worldforged permaneça ativo.
> Antes disso, faça seu backup em **Menu lateral → Dados & Backup → Exportar Dados da Campanha (`.json`)** e carregue o arquivo no Worldforged em **Menu lateral → Dados & Backup → Carregar Dados da Campanha**.

Este repositório reúne uma adaptação do **Stargazer** e do **Dataforged** com foco em **suporte multi-idioma (`en-US` e `pt-BR`)**, tradução completa para **Português Brasileiro (PT-BR)**, melhorias de usabilidade e deploy estático no GitHub Pages para jogar *Ironsworn: Starforged* solo ou em grupo.

---

## O que estamos fazendo neste repositório

1. **Suporte Multi-Idioma no `stargazer/` (`vue-i18n@^9`):**
   - Troca de idioma ao vivo (`EN` ↔ `PT-BR`) diretamente na interface, com persistência da preferência em `IndexedDB` (`IConfig.locale`) e sincronização com o pacote de idioma do Quasar.
   - Desacoplamento de `$id`s internos, slugs de ícones e chaves canônicas salvas no `IndexedDB` em relação aos textos exibidos na tela (garantindo compatibilidade com saves antigos).
   - Tradução completa da interface do `stargazer` (`src/i18n/en-US.ts` e `src/i18n/pt-BR.ts`) + script de paridade `npm run test:i18n`.

2. **Por que fizemos um fork/adaptação local do `dataforged/`:**
   - O pacote oficial `dataforged` (`^1.5.3` no npm, mantido em [`rsek/dataforged`](https://github.com/rsek/dataforged)) contém apenas os dados do jogo em inglês e não exporta múltiplos idiomas nem uma API de seleção de locale.
   - Para traduzir **Ativos (Assets)**, **Movimentos (Moves)**, **Verdades do Cenário (Setting Truths)** e as **13 categorias de Oráculos** consumidas pelo `stargazer` sem quebrar referências internas (`$id`s e links Markdown `[Label](Starforged/...)`), mantemos o `dataforged/` neste workspace com o arquivo `dataforged/src/starforged/dataforged.pt-br.json`, as exportações `starforgedPtBr`, `starforgedLocales` e `getStarforgedData(locale)`, e o validador de paridade estrutural `scripts/verify-parity.mjs`.
   - O `stargazer/package.json` deste repositório aponta para `"dataforged": "file:../dataforged"` para consumir diretamente essa versão multi-idioma durante o build.

3. **Melhorias incorporadas e correções:**
   - **PRs puxados do repositório original [`nboughton/stargazer`](https://github.com/nboughton/stargazer)** (créditos a **Peter Csaki — [`@csakip`](https://github.com/csakip)**):
     - [PR #33 — Switch to non bold text after inserting texts to journal](https://github.com/nboughton/stargazer/pull/33): adiciona `&nbsp;` após `</b>` ao inserir rolagens e registros no Diário, evitando que o texto digitado em seguida continue em negrito.
     - [PR #34 — Change/progress icons as in starforged](https://github.com/nboughton/stargazer/pull/34): substitui os ícones genéricos das caixas de progresso por SVGs fiéis aos traços oficiais do livro de *Starforged* (`public/icons/progress-icons.svg`).
   - **Correção nas Trilhas de Legado (`LegacyTrack.vue`):** permite marcar/desmarcar o checkbox `+10` diretamente (mantendo a limpeza automática das 10 caixas quando todas já estiverem completas).

---

## Como executar localmente

```bash
# 1. Compilar o dataforged local
cd dataforged
npm install
npm run build

# 2. Rodar o stargazer em modo desenvolvimento ou build
cd ../stargazer
npm install
npm run dev      # servidor local de desenvolvimento
# ou:
npx quasar build # gera dist/spa para hospedagem estática
```

---

## Como contribuir

Este repositório é **público** e aberto a contribuições! Você pode ajudar com:
- Revisões ou melhorias na tradução PT-BR (`dataforged/src/starforged/dataforged.pt-br.json` e `stargazer/src/i18n/pt-BR.ts`);
- Adição de novos idiomas ao `stargazer` e `dataforged`;
- Correções de bugs e novas funcionalidades.

Para contribuir:
1. Leia o [Guia de Contribuição](CONTRIBUTING.md).
2. Faça um **fork** deste repositório (`CaioTome/starforged`) e crie uma branch para sua alteração (`git checkout -b feat/minha-contribuicao`).
3. Garanta que os validadores locais passam executando `./verify-pr.sh` na raiz do projeto.
4. Abra um **Pull Request** preenchendo o template (ou abra uma **Issue** para relatar bugs e sugerir ideias).

---

## Créditos

- ***Ironsworn: Starforged*** criado por **Shawn Tomkin** ([ironswornrpg.com](https://www.ironswornrpg.com/)).
- **Stargazer** criado originalmente por **Nick Boughton** ([`nboughton/stargazer`](https://github.com/nboughton/stargazer) / `@tiberianpun`).
- **Dataforged** criado originalmente por **rsek** ([`rsek/dataforged`](https://github.com/rsek/dataforged)).
- **PRs #33 e #34** (texto normal após inserção no Diário e ícones oficiais de caixas de progresso) por **Peter Csaki** ([`@csakip`](https://github.com/csakip)).

