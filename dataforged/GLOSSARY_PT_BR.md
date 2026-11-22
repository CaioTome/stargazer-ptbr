# Glossário Canônico PT-BR — *Ironsworn: Starforged* (`dataforged` & `stargazer`)

Este documento é a **fonte única de verdade terminológica** para a localização em Português do Brasil (PT-BR) de *Ironsworn: Starforged* nos pacotes `dataforged` (M2 Regras Centrais, M3 Oráculos) e `stargazer` (M4/M5 Interface).

> **Convenções de Referência:**
> - Sempre que `00.ignore/Como Jogar Starforged.pdf` define um termo claro e sem colisões, ele é adotado diretamente (ex.: *Sucesso Forte*, *Sucesso Fraco*, *Falha*, *Momentum*, *Queimar Momentum*, *No Controle*, *Em Má Posição*, *Saúde*, *Espírito*, *Suprimentos*, *Integridade*).
> - Para termos ausentes no PDF resumido (os 5 *Atributos*, *Ativos*, *Impactos*, *Trilhas de Legado*), adota-se o padrão consolidado brasileiro de *Ironsworn / Starforged* (Tria Editora), mantendo **Momentum** como termo canônico para evitar mistura com *Impulso* (documentado apenas como nota).
> - Todos os `$id`s, chaves estruturais JSON, valores numéricos/booleanos, tokens `Conditions` (`Battered`, `Cursed`, `Out of Action`, `Wrecked`), `Source.Title`/`Authors`/`Date`, `Inputs[].Set[].{Key, Type, Value}`, tokens `${{...}}` / `{{...}}` e destinos de links Markdown `[Rótulo](Starforged/...)` são **estritamente invariantes**.

---

## 1. Atributos (`Stats`)

| English | PT-BR (Canônico) | Notas |
|---|---|---|
| `Edge` | **Gume** | Agilidade, velocidade, combate à distância |
| `Heart` | **Coração** | Coragem, força de vontade, empatia, sociabilidade |
| `Iron` | **Ferro** | Força física, resistência, agressividade, combate corpo a corpo |
| `Shadow` | **Sombra** | Furtividade, astúcia, engano; **nunca** usar para o Ativo `Path/Shade` (usar **Vulto**) |
| `Wits` | **Centelha** | Percepção, conhecimento, tecnologia, sobrevivência |

---

## 2. Trilhas, Medidores e Condições (`Tracks, Meters & Conditions`)

| English | PT-BR (Canônico) | Notas |
|---|---|---|
| `Momentum` | **Momentum** | Padrão do PDF (`Como Jogar Starforged.pdf`); não misturar com *Impulso* |
| `Burn Momentum` | **Queimar Momentum** | Cancelar Dados de Desafio com valor inferior ao Momentum |
| `Momentum Reset` / `Reset` | **Reinício de Momentum** / **Reinício** | Valor para o qual o Momentum retorna após ser queimado |
| `Health` | **Saúde** | Medidor do personagem e de *Companheiros* |
| `Spirit` | **Espírito** | Medidor de resiliência mental/emocional |
| `Supply` | **Suprimentos** | Usar *Suprimento* apenas quando estritamente singular em frase |
| `Integrity` | **Integridade** | Medidor de *Veículos de Comando* e *Veículos de Apoio* |
| `Condition Meter` | **Medidor de Condição** | Medidor genérico de Ativos |
| `Cargo` (Meter) | **Carga** | Medidor de `Module/Expanded_Hold` |
| `Ammo` (Meter) | **Munição** | Medidor de `Module/Missile_Array` e `Path/Archer` |
| `Shields` (Meter) | **Escudos** | Medidor de `Module/Shields` |
| `Safety` (Meter) | **Segurança** | Medidor de `Path/Courier` |
| `Fire` (Meter) | **Fogo** | Medidor de `Path/Firebrand` |
| `Command` (Meter) | **Comando** | Medidor de `Path/Crew_Commander` |
| `Power` (Meter) | **Poder** | Medidor de `Deed/Fleet_Commander` |
| `Progress Track` | **Trilha de Progresso** | Trilhas de Missão, Combate, Expedição, Conexão e Cena |
| `Legacy Track` | **Trilha de Legado** | Trilhas de experiência de longo prazo |
| `Quests` (Legacy Track) | **Missões** | Trilha de Legado para Juramentos cumpridos |
| `Bonds` (Legacy Track) | **Vínculos** | Trilha de Legado para Conexões e Vínculos |
| `Discoveries` (Legacy Track) | **Descobertas** | Trilha de Legado para Expedições e Descobertas |
| `Special Track` | **Trilha Especial** | Termo legado de sistema |
| `Hold` | **Porão** / **Manter** | Substantivo em *Porão Expandido*; verbo *manter/segurar* em texto |
| `Out of Action` | **Fora de Ação** | Texto exibido; token `Conditions` permanece `"Out of Action"` |
| `Wrecked` | **Destruído** | Texto exibido; token `Conditions` permanece `"Wrecked"` |
| `Broken` | **Quebrado** | Estado de módulo (`Broken`) ou implante (`Broken (Augment 1)` → `Quebrado (Aprimoramento 1)`) |

---

## 3. Resultados e Mecânicas de Dados (`Outcomes & Dice Mechanics`)

| English | PT-BR (Canônico) | Notas |
|---|---|---|
| `Strong Hit` | **Sucesso Forte** | Valor de Ação supera ambos os Dados de Desafio |
| `Weak Hit` | **Sucesso Fraco** | Valor de Ação supera um Dado de Desafio |
| `Miss` | **Falha** | Valor de Ação não supera nenhum Dado de Desafio |
| `Match` / `with a match` | **Par** / **com um par** | Ambos os Dados de Desafio mostram o mesmo número |
| `Hit` / `On a hit` / `Score a hit` | **Acerto** / **Em um acerto** / **Obter um acerto** | Sucesso Forte ou Fraco genérico (distinguir de `takes a hit` → *sofre um golpe/impacto*) |
| `Action Die` | **Dado de Ação** | `1d6` |
| `Challenge Dice` / `Challenge Die` | **Dados de Desafio** / **Dado de Desafio** | `2d10` |
| `Action Score` | **Valor de Ação** | Dado de Ação + Atributo + Bônus (máx. 10) |
| `Action Roll` | **Rolagem de Ação** | — |
| `Progress Roll` | **Rolagem de Progresso** | — |
| `Progress Move` | **Movimento de Progresso** | — |
| `Adds` | **Bônus** | Modificadores positivos somados à rolagem |
| `In Control` | **No Controle** | Posição vantajosa em combate/cena |
| `In a Bad Spot` | **Em Má Posição** | Posição desvantajosa em combate/cena |
| `Reroll` / `Roll again` | **Rerrolar** (`rerrole`) / **Rolar novamente** (`role novamente`) | — |
| `Roll +stat` | **Role +atributo** | Ex.: `Roll +edge` → *Role +gume* |
| `Add +N` | **Some +N** | Modificador aditivo à rolagem |
| `Take +N` | **Receba +N** | Ganho em medidor (ex.: `take +1 momentum` → *receba +1 de momentum*) |
| `Suffer -N` | **Sofra -N** | Perda em medidor (ex.: `suffer -1 health` → *sofra -1 de saúde*) |
| `Mark progress` | **Marcar progresso** | Avançar uma Trilha de Progresso |
| `Tick` / `Box` | **Traço** / **Caixa** | Subdivisões da Trilha de Progresso (4 traços = 1 caixa) |
| `Clear` | **Apagar** / **Remover** | *Apagar* para trilhas/juramentos; *remover* para impactos/estados |
| `Debility` / `Debilities` | **Debilidade** / **Debilidades** | Condições e impactos que penalizam o personagem |
| `Move` / `Asset` | **Movimento** / **Ativo** | Estruturas centrais do sistema |

---

## 4. Classificações de Desafio (`Ranks`)

| English | PT-BR (Canônico) |
|---|---|
| `Troublesome` | **Problemático** |
| `Dangerous` | **Perigoso** |
| `Formidable` | **Formidável** |
| `Extreme` | **Extremo** |
| `Epic` | **Épico** |

---

## 5. Impactos (`Impacts`)

> **Nota de Schema:** No `dataforged.pt-br.json`, os tokens da array `Conditions` (`Battered`, `Cursed`, etc.) são **invariantes**. Apenas descrições e textos de interface usam os termos PT-BR abaixo.

| Categoria (EN) | Categoria (PT-BR) | Impacto (EN) | Impacto (PT-BR) |
|---|---|---|---|
| `Misfortunes` | **Infortúnios** | `Wounded` | **Ferido** |
| `Misfortunes` | **Infortúnios** | `Shaken` | **Abalado** |
| `Misfortunes` | **Infortúnios** | `Unprepared` | **Despreparado** |
| `Lasting Effects` | **Efeitos Duradouros** | `Permanently Harmed` | **Permanentemente Ferido** |
| `Lasting Effects` | **Efeitos Duradouros** | `Traumatized` | **Traumatizado** |
| `Burdens` | **Fardos** | `Doomed` | **Condenado** |
| `Burdens` | **Fardos** | `Tormented` | **Atormentado** |
| `Burdens` | **Fardos** | `Indebted` | **Endividado** |
| `Current Vehicle` | **Veículo Atual** | `Battered` | **Avariado** |
| `Current Vehicle` | **Veículo Atual** | `Cursed` | **Amaldiçoado** |

---

## 6. Categorias de Movimentos — Todas as 12 (`Move Categories`)

| `$id` | EN `Name` | EN `Display.Title` | PT-BR `Name` | PT-BR `Display.Title` |
|---|---|---|---|---|
| `Starforged/Moves/Session` | `Session` | `Session Moves` | **Sessão** | **Movimentos de Sessão** |
| `Starforged/Moves/Adventure` | `Adventure` | `Adventure Moves` | **Aventura** | **Movimentos de Aventura** |
| `Starforged/Moves/Quest` | `Quest` | `Quest Moves` | **Missão** | **Movimentos de Missão** |
| `Starforged/Moves/Connection` | `Connection` | `Connection Moves` | **Conexão** | **Movimentos de Conexão** |
| `Starforged/Moves/Exploration` | `Exploration` | `Exploration Moves` | **Exploração** | **Movimentos de Exploração** |
| `Starforged/Moves/Combat` | `Combat` | `Combat Moves` | **Combate** | **Movimentos de Combate** |
| `Starforged/Moves/Suffer` | `Suffer` | `Suffer Moves` | **Sofrimento** | **Movimentos de Sofrimento** |
| `Starforged/Moves/Recover` | `Recover` | `Recover Moves` | **Recuperação** | **Movimentos de Recuperação** |
| `Starforged/Moves/Threshold` | `Threshold` | `Threshold Moves` | **Limiar** | **Movimentos de Limiar** |
| `Starforged/Moves/Legacy` | `Legacy` | `Legacy Moves` | **Legado** | **Movimentos de Legado** |
| `Starforged/Moves/Fate` | `Fate` | `Fate Moves` | **Destino** | **Movimentos de Destino** |
| `Starforged/Moves/Scene_Challenge` | `Scene Challenge` | `Scene Challenge Moves` | **Desafio de Cena** | **Movimentos de Desafio de Cena** |

---

## 7. Todos os 56 Movimentos (`Moves`) + 13 Movimentos de Ativo

> **Regra de Links Markdown:** Todos os 686 links `[Rótulo](Starforged/Moves/...)` presentes nas regras centrais devem manter o destino `$id` idêntico ao inglês e traduzir `[Rótulo]` exatamente com o `PT-BR Name` correspondente desta tabela (inclusive o caso `[Pay_the_Price](Starforged/Moves/Fate/Pay_the_Price)` → `[Pagar o Preço](Starforged/Moves/Fate/Pay_the_Price)`). Os 48 destinos referenciados por links estão marcados com `*`.

| # | `$id` | EN `Name` | PT-BR `Name` (Canônico) | Notas |
|---|---|---|---|---|
| 1 | `Starforged/Moves/Session/Begin_a_Session` | `Begin a Session` | **Iniciar uma Sessão** | — |
| 2 | `Starforged/Moves/Session/Set_a_Flag` * | `Set a Flag` | **Definir um Sinalizador** | — |
| 3 | `Starforged/Moves/Session/Change_Your_Fate` * | `Change Your Fate` | **Mudar seu Destino** | — |
| 4 | `Starforged/Moves/Session/Take_a_Break` | `Take a Break` | **Fazer uma Pausa** | — |
| 5 | `Starforged/Moves/Session/End_a_Session` * | `End a Session` | **Encerrar uma Sessão** | — |
| 6 | `Starforged/Moves/Adventure/Face_Danger` * | `Face Danger` | **Enfrentar o Perigo** | PDF p. 1 |
| 7 | `Starforged/Moves/Adventure/Secure_an_Advantage` * | `Secure an Advantage` | **Garantir uma Vantagem** | PDF p. 1 |
| 8 | `Starforged/Moves/Adventure/Gather_Information` * | `Gather Information` | **Reunir Informações** | — |
| 9 | `Starforged/Moves/Adventure/Compel` * | `Compel` | **Compelir** | — |
| 10 | `Starforged/Moves/Adventure/Aid_Your_Ally` * | `Aid Your Ally` | **Ajudar seu Aliado** | — |
| 11 | `Starforged/Moves/Adventure/Check_Your_Gear` * | `Check Your Gear` | **Verificar seu Equipamento** | — |
| 12 | `Starforged/Moves/Quest/Swear_an_Iron_Vow` * | `Swear an Iron Vow` | **Fazer um Juramento de Ferro** | PDF p. 1 abrevia para *Fazer um Juramento* |
| 13 | `Starforged/Moves/Quest/Reach_a_Milestone` * | `Reach a Milestone` | **Alcançar um Marco** | PDF p. 1 |
| 14 | `Starforged/Moves/Quest/Fulfill_Your_Vow` * | `Fulfill Your Vow` | **Cumprir seu Juramento** | PDF p. 1 |
| 15 | `Starforged/Moves/Quest/Forsake_Your_Vow` * | `Forsake Your Vow` | **Abandonar seu Juramento** | — |
| 16 | `Starforged/Moves/Connection/Make_a_Connection` * | `Make a Connection` | **Criar uma Conexão** | — |
| 17 | `Starforged/Moves/Connection/Develop_Your_Relationship` * | `Develop Your Relationship` | **Desenvolver sua Relação** | Opções `Challenge Rank` → **Nível de Desafio** |
| 18 | `Starforged/Moves/Connection/Test_Your_Relationship` * | `Test Your Relationship` | **Testar sua Relação** | — |
| 19 | `Starforged/Moves/Connection/Forge_a_Bond` * | `Forge a Bond` | **Forjar um Vínculo** | — |
| 20 | `Starforged/Moves/Exploration/Undertake_an_Expedition` * | `Undertake an Expedition` | **Empreender uma Expedição** | — |
| 21 | `Starforged/Moves/Exploration/Explore_a_Waypoint` * | `Explore a Waypoint` | **Explorar um Ponto de Rota** | — |
| 22 | `Starforged/Moves/Exploration/Make_a_Discovery` * | `Make a Discovery` | **Fazer uma Descoberta** | — |
| 23 | `Starforged/Moves/Exploration/Confront_Chaos` * | `Confront Chaos` | **Confrontar o Caos** | — |
| 24 | `Starforged/Moves/Exploration/Finish_an_Expedition` * | `Finish an Expedition` | **Concluir uma Expedição** | — |
| 25 | `Starforged/Moves/Exploration/Set_a_Course` * | `Set a Course` | **Traçar um Curso** | — |
| 26 | `Starforged/Moves/Combat/Enter_the_Fray` * | `Enter the Fray` | **Entrar na Luta** | PDF p. 2, 3 |
| 27 | `Starforged/Moves/Combat/Gain_Ground` * | `Gain Ground` | **Ganhar Terreno** | PDF p. 2, 3 |
| 28 | `Starforged/Moves/Combat/React_Under_Fire` * | `React Under Fire` | **Reagir Sob Fogo** | PDF p. 2 |
| 29 | `Starforged/Moves/Combat/Strike` * | `Strike` | **Atacar** | PDF p. 2, 3 |
| 30 | `Starforged/Moves/Combat/Clash` * | `Clash` | **Revidar** | Distinto de *Atacar* (`Strike`) |
| 31 | `Starforged/Moves/Combat/Take_Decisive_Action` * | `Take Decisive Action` | **Tomar Ação Decisiva** | PDF p. 3 parafraseia *Encerrar a Luta* |
| 32 | `Starforged/Moves/Combat/Face_Defeat` | `Face Defeat` | **Enfrentar a Derrota** | — |
| 33 | `Starforged/Moves/Combat/Battle` | `Battle` | **Batalhar** | — |
| 34 | `Starforged/Moves/Suffer/Lose_Momentum` * | `Lose Momentum` | **Perder Momentum** | — |
| 35 | `Starforged/Moves/Suffer/Endure_Harm` * | `Endure Harm` | **Suportar Dano** | PDF p. 3 |
| 36 | `Starforged/Moves/Suffer/Endure_Stress` * | `Endure Stress` | **Suportar Estresse** | PDF p. 3 |
| 37 | `Starforged/Moves/Suffer/Companion_Takes_a_Hit` * | `Companion Takes a Hit` | **Companheiro Sofre um Golpe** | — |
| 38 | `Starforged/Moves/Suffer/Sacrifice_Resources` * | `Sacrifice Resources` | **Sacrificar Recursos** | — |
| 39 | `Starforged/Moves/Suffer/Withstand_Damage` * | `Withstand Damage` | **Resistir a Dano** | Evita colisão com *Suportar Dano* (`Endure Harm`); PDF p. 3 usa *Suportar Dano de Veículo* |
| 40 | `Starforged/Moves/Recover/Sojourn` * | `Sojourn` | **Fazer Escala** | — |
| 41 | `Starforged/Moves/Recover/Heal` * | `Heal` | **Curar** | — |
| 42 | `Starforged/Moves/Recover/Hearten` * | `Hearten` | **Recobrar o Ânimo** | — |
| 43 | `Starforged/Moves/Recover/Resupply` * | `Resupply` | **Reabastecer** | — |
| 44 | `Starforged/Moves/Recover/Repair` * | `Repair` | **Reparar** | — |
| 45 | `Starforged/Moves/Threshold/Face_Death` * | `Face Death` | **Enfrentar a Morte** | — |
| 46 | `Starforged/Moves/Threshold/Face_Desolation` * | `Face Desolation` | **Enfrentar a Desolação** | — |
| 47 | `Starforged/Moves/Threshold/Overcome_Destruction` * | `Overcome Destruction` | **Superar a Destruição** | — |
| 48 | `Starforged/Moves/Legacy/Earn_Experience` | `Earn Experience` | **Ganhar Experiência** | — |
| 49 | `Starforged/Moves/Legacy/Advance` * | `Advance` | **Avançar** | — |
| 50 | `Starforged/Moves/Legacy/Continue_a_Legacy` | `Continue a Legacy` | **Continuar um Legado** | — |
| 51 | `Starforged/Moves/Fate/Ask_the_Oracle` * | `Ask the Oracle` | **Consultar o Oráculo** | — |
| 52 | `Starforged/Moves/Fate/Pay_the_Price` * | `Pay the Price` | **Pagar o Preço** | PDF p. 2, 3 |
| 53 | `Starforged/Moves/Scene_Challenge/Begin_the_Scene` | `Begin the Scene` | **Iniciar a Cena** | — |
| 54 | `Starforged/Moves/Scene_Challenge/Face_Danger` * | `Face Danger` | **Enfrentar o Perigo** | Variante Desafio de Cena |
| 55 | `Starforged/Moves/Scene_Challenge/Secure_an_Advantage` * | `Secure an Advantage` | **Garantir uma Vantagem** | Variante Desafio de Cena |
| 56 | `Starforged/Moves/Scene_Challenge/Finish_the_Scene` | `Finish the Scene` | **Concluir a Cena** | — |

### 7.1 Os 13 Movimentos de Habilidade de Ativo (`Asset-Ability Moves`)

| # | `$id` | Ativo (EN) | EN `Name` | PT-BR `Name` (Canônico) |
|---|---|---|---|---|
| 1 | `Starforged/Moves/Assets/Module/Grappler/Abilities/1/Ready_Grappler` | `Grappler` | `Ready Grappler` | **Preparar Garras** |
| 2 | `Starforged/Moves/Assets/Module/Internal_Refit/Abilities/2/Draw_Reserves` | `Internal Refit` | `Draw Reserves` | **Recorrer às Reservas** |
| 3 | `Starforged/Moves/Assets/Module/Shields/Abilities/1/Raise_Shields` | `Shields` | `Raise Shields` | **Erguer Escudos** |
| 4 | `Starforged/Moves/Assets/Path/Archer/Abilities/1/Craft_Projectiles` | `Archer` | `Craft Projectiles` | **Fabricar Projéteis** |
| 5 | `Starforged/Moves/Assets/Path/Artist/Abilities/3/Commemorate` | `Artist` | `Commemorate` | **Comemorar** |
| 6 | `Starforged/Moves/Assets/Path/Empath/Abilities/1/Read_Heart` | `Empath` | `Read Heart` | **Ler o Coração** |
| 7 | `Starforged/Moves/Assets/Path/Firebrand/Abilities/1/Gather_Energy` | `Firebrand` | `Gather Energy` | **Acumular Energia** |
| 8 | `Starforged/Moves/Assets/Path/Looper/Abilities/2/Loop_Back` | `Looper` | `Loop Back` | **Retroceder no Tempo** |
| 9 | `Starforged/Moves/Assets/Path/Outcast/Abilities/2/Scrape_By` | `Outcast` | `Scrape By` | **Viver de Sobras** |
| 10 | `Starforged/Moves/Assets/Path/Shade/Abilities/2/Shroud_in_Darkness` | `Shade` | `Shroud in Darkness` | **Envolver em Trevas** |
| 11 | `Starforged/Moves/Assets/Path/Sniper/Abilities/1/Snipe_Minor_Foe` | `Sniper` | `Snipe Minor Foe` | **Abater Inimigo Menor** |
| 12 | `Starforged/Moves/Assets/Path/Crew_Commander/Abilities/1/Bolster_Crew` | `Crew Commander` | `Bolster Crew` | **Fortalecer Tripulação** |
| 13 | `Starforged/Moves/Assets/Deed/Vanguard/Abilities/1/Seek_Safe_Haven` | `Vanguard` | `Seek Safe Haven` | **Buscar Porto Seguro** |

---

## 8. Tipos de Ativo (`Asset Types`) e Todos os 90 Ativos (`Assets`)

### 8.1 Os 6 Tipos de Ativo

| `$id` | EN `Name` | PT-BR (Singular / `Name`) | PT-BR (Plural) |
|---|---|---|---|
| `Starforged/Assets/Command_Vehicle` | `Command Vehicle` | **Veículo de Comando** | **Veículos de Comando** |
| `Starforged/Assets/Module` | `Module` | **Módulo** | **Módulos** |
| `Starforged/Assets/Support_Vehicle` | `Support Vehicle` | **Veículo de Apoio** | **Veículos de Apoio** |
| `Starforged/Assets/Path` | `Path` | **Caminho** | **Caminhos** |
| `Starforged/Assets/Companion` | `Companion` | **Companheiro** | **Companheiros** |
| `Starforged/Assets/Deed` | `Deed` | **Feito** | **Feitos** |

### 8.2 Regras de Desambiguação de Ativos e Entradas (`Inputs`)

- `Path/Shade` → **Vulto** (evita colisão com o Atributo `Shadow` → **Sombra**).
- `Module/Shields` → **Escudos** (nome do módulo e do medidor; nunca deixar em inglês).
- `Module/Expanded_Hold` → **Porão Expandido**, com medidor `Cargo` → **Carga** (nunca deixar em inglês).
- `Companion/Banshee` → **Banshee Estelar** (evita manter palavra única idêntica ao inglês).
- `Companion/Sprite` → **Silfo**; `Glowcat` → **Gato-Luminescente**; `Rockhorn` → **Chifre-Rocha**; `Voidglider` → **Planador do Vazio**.
- `Path/Devotant/Inputs/Linked_Stat`: traduzir `Options[].Name` (`Gume`, `Coração`, `Ferro`, `Sombra`, `Centelha`) e **manter invariantes** `Options[].Set[0].Value` (`Edge`, `Heart`, `Iron`, `Shadow`, `Wits`).
- Campos `Inputs[].Name`: `Name` → **Nome**, `Victory Marks` → **Marcas de Vitória**, `One` → **Um**, `Two` → **Dois**, `Ideology` → **Ideologia**, `Linked Stat` → **Atributo Vinculado**, `Last of` → **Último de**, `Expertise` → **Especialidade**, `Bond-mate` → **Parceiro de Vínculo**, `Identifier` → **Identificador**; e entradas em habilidades (`Abilities[].Inputs[].Name`): `Stained reputation` → **Reputação manchada** (`Deed/Marked`), `Notable foe or force tracks you down` → **Inimigo ou força notável rastreia você** (`Path/Fugitive`), `Relic` → **Relíquia** (`Path/Vestige`).

### 8.3 Catálogo Completo dos 90 Ativos

| Tipo | `$id` | EN `Name` | PT-BR `Name` |
|---|---|---|---|
| Veículo de Comando | `Starforged/Assets/Command_Vehicle/Starship` | `Starship` | **Nave Estelar** |
| Módulo | `Starforged/Assets/Module/Engine_Upgrade` | `Engine Upgrade` | **Melhoria de Motor** |
| Módulo | `Starforged/Assets/Module/Expanded_Hold` | `Expanded Hold` | **Porão Expandido** |
| Módulo | `Starforged/Assets/Module/Grappler` | `Grappler` | **Garras de Atracação** |
| Módulo | `Starforged/Assets/Module/Heavy_Cannons` | `Heavy Cannons` | **Canhões Pesados** |
| Módulo | `Starforged/Assets/Module/Internal_Refit` | `Internal Refit` | **Reforma Interna** |
| Módulo | `Starforged/Assets/Module/Medbay` | `Medbay` | **Enfermaria** |
| Módulo | `Starforged/Assets/Module/Missile_Array` | `Missile Array` | **Bateria de Mísseis** |
| Módulo | `Starforged/Assets/Module/Overseer` | `Overseer` | **Supervisor** |
| Módulo | `Starforged/Assets/Module/Reinforced_Hull` | `Reinforced Hull` | **Casco Reforçado** |
| Módulo | `Starforged/Assets/Module/Research_Lab` | `Research Lab` | **Laboratório de Pesquisa** |
| Módulo | `Starforged/Assets/Module/Sensor_Array` | `Sensor Array` | **Matriz de Sensores** |
| Módulo | `Starforged/Assets/Module/Shields` | `Shields` | **Escudos** |
| Módulo | `Starforged/Assets/Module/Stealth_Tech` | `Stealth Tech` | **Tecnologia Furtiva** |
| Módulo | `Starforged/Assets/Module/Vehicle_Bay` | `Vehicle Bay` | **Baía de Veículos** |
| Módulo | `Starforged/Assets/Module/Workshop` | `Workshop` | **Oficina** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Exosuit` | `Exosuit` | **Exotraje** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Hoverbike` | `Hoverbike` | **Moto Flutuadora** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Rover` | `Rover` | **Veículo Explorador** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Service_Pod` | `Service Pod` | **Cápsula de Serviço** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Shuttle` | `Shuttle` | **Lançadeira** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Skiff` | `Skiff` | **Esquife** |
| Veículo de Apoio | `Starforged/Assets/Support_Vehicle/Snub_Fighter` | `Snub Fighter` | **Caça Leve** |
| Caminho | `Starforged/Assets/Path/Ace` | `Ace` | **Ás** |
| Caminho | `Starforged/Assets/Path/Archer` | `Archer` | **Arqueiro** |
| Caminho | `Starforged/Assets/Path/Armored` | `Armored` | **Blindado** |
| Caminho | `Starforged/Assets/Path/Artist` | `Artist` | **Artista** |
| Caminho | `Starforged/Assets/Path/Augmented` | `Augmented` | **Aprimorado** |
| Caminho | `Starforged/Assets/Path/Bannersworn` | `Bannersworn` | **Porta-Estandarte** |
| Caminho | `Starforged/Assets/Path/Blademaster` | `Blademaster` | **Mestre das Lâminas** |
| Caminho | `Starforged/Assets/Path/Bounty_Hunter` | `Bounty Hunter` | **Caçador de Recompensas** |
| Caminho | `Starforged/Assets/Path/Brawler` | `Brawler` | **Brutamontes** |
| Caminho | `Starforged/Assets/Path/Courier` | `Courier` | **Mensageiro** |
| Caminho | `Starforged/Assets/Path/Demolitionist` | `Demolitionist` | **Demolidor** |
| Caminho | `Starforged/Assets/Path/Devotant` | `Devotant` | **Devoto** |
| Caminho | `Starforged/Assets/Path/Diplomat` | `Diplomat` | **Diplomata** |
| Caminho | `Starforged/Assets/Path/Empath` | `Empath` | **Empata** |
| Caminho | `Starforged/Assets/Path/Explorer` | `Explorer` | **Explorador** |
| Caminho | `Starforged/Assets/Path/Fated` | `Fated` | **Predestinado** |
| Caminho | `Starforged/Assets/Path/Firebrand` | `Firebrand` | **Pirocinético** |
| Caminho | `Starforged/Assets/Path/Fugitive` | `Fugitive` | **Fugitivo** |
| Caminho | `Starforged/Assets/Path/Gearhead` | `Gearhead` | **Mecânico** |
| Caminho | `Starforged/Assets/Path/Gunner` | `Gunner` | **Artilheiro** |
| Caminho | `Starforged/Assets/Path/Gunslinger` | `Gunslinger` | **Pistoleiro** |
| Caminho | `Starforged/Assets/Path/Haunted` | `Haunted` | **Assombrado** |
| Caminho | `Starforged/Assets/Path/Healer` | `Healer` | **Curandeiro** |
| Caminho | `Starforged/Assets/Path/Infiltrator` | `Infiltrator` | **Infiltrador** |
| Caminho | `Starforged/Assets/Path/Kinetic` | `Kinetic` | **Cinético** |
| Caminho | `Starforged/Assets/Path/Leader` | `Leader` | **Líder** |
| Caminho | `Starforged/Assets/Path/Looper` | `Looper` | **Regressor Temporal** |
| Caminho | `Starforged/Assets/Path/Lore_Hunter` | `Lore Hunter` | **Caçador de Saberes** |
| Caminho | `Starforged/Assets/Path/Loyalist` | `Loyalist` | **Lealista** |
| Caminho | `Starforged/Assets/Path/Mercenary` | `Mercenary` | **Mercenário** |
| Caminho | `Starforged/Assets/Path/Naturalist` | `Naturalist` | **Naturalista** |
| Caminho | `Starforged/Assets/Path/Navigator` | `Navigator` | **Navegador** |
| Caminho | `Starforged/Assets/Path/Outcast` | `Outcast` | **Pária** |
| Caminho | `Starforged/Assets/Path/Scavenger` | `Scavenger` | **Sucateiro** |
| Caminho | `Starforged/Assets/Path/Scoundrel` | `Scoundrel` | **Canalha** |
| Caminho | `Starforged/Assets/Path/Seer` | `Seer` | **Vidente** |
| Caminho | `Starforged/Assets/Path/Shade` | `Shade` | **Vulto** |
| Caminho | `Starforged/Assets/Path/Slayer` | `Slayer` | **Matador** |
| Caminho | `Starforged/Assets/Path/Sleuth` | `Sleuth` | **Detetive** |
| Caminho | `Starforged/Assets/Path/Sniper` | `Sniper` | **Franco-Atirador** |
| Caminho | `Starforged/Assets/Path/Tech` | `Tech` | **Tecnólogo** |
| Caminho | `Starforged/Assets/Path/Trader` | `Trader` | **Comerciante** |
| Caminho | `Starforged/Assets/Path/Vestige` | `Vestige` | **Vestígio** |
| Caminho | `Starforged/Assets/Path/Veteran` | `Veteran` | **Veterano** |
| Caminho | `Starforged/Assets/Path/Voidborn` | `Voidborn` | **Nascido no Vazio** |
| Caminho | `Starforged/Assets/Path/Weapon_Master` | `Weapon Master` | **Mestre de Armas** |
| Caminho | `Starforged/Assets/Path/Crew_Commander` | `Crew Commander` | **Comandante de Tripulação** |
| Companheiro | `Starforged/Assets/Companion/Banshee` | `Banshee` | **Banshee Estelar** |
| Companheiro | `Starforged/Assets/Companion/Combat_Bot` | `Combat Bot` | **Robô de Combate** |
| Companheiro | `Starforged/Assets/Companion/Glowcat` | `Glowcat` | **Gato-Luminescente** |
| Companheiro | `Starforged/Assets/Companion/Protocol_Bot` | `Protocol Bot` | **Robô de Protocolo** |
| Companheiro | `Starforged/Assets/Companion/Rockhorn` | `Rockhorn` | **Chifre-Rocha** |
| Companheiro | `Starforged/Assets/Companion/Sidekick` | `Sidekick` | **Parceiro** |
| Companheiro | `Starforged/Assets/Companion/Sprite` | `Sprite` | **Silfo** |
| Companheiro | `Starforged/Assets/Companion/Survey_Bot` | `Survey Bot` | **Robô de Reconhecimento** |
| Companheiro | `Starforged/Assets/Companion/Symbiote` | `Symbiote` | **Simbionte** |
| Companheiro | `Starforged/Assets/Companion/Utility_Bot` | `Utility Bot` | **Robô Utilitário** |
| Companheiro | `Starforged/Assets/Companion/Voidglider` | `Voidglider` | **Planador do Vazio** |
| Feito | `Starforged/Assets/Deed/Bonded` | `Bonded` | **Vinculado** |
| Feito | `Starforged/Assets/Deed/Homesteader` | `Homesteader` | **Colono** |
| Feito | `Starforged/Assets/Deed/Marked` | `Marked` | **Marcado** |
| Feito | `Starforged/Assets/Deed/Oathbreaker` | `Oathbreaker` | **Quebra-Juramento** |
| Feito | `Starforged/Assets/Deed/Revenant` | `Revenant` | **Retornado** |
| Feito | `Starforged/Assets/Deed/Survivor` | `Survivor` | **Sobrevivente** |
| Feito | `Starforged/Assets/Deed/Vanguard` | `Vanguard` | **Vanguarda** |
| Feito | `Starforged/Assets/Deed/Cohort` | `Cohort` | **Coorte** |
| Feito | `Starforged/Assets/Deed/Fleet_Commander` | `Fleet Commander` | **Comandante de Frota** |

---

## 9. Categorias de Oráculos — Todas as 14 (`Oracle Categories`)

> **Escopo:** `Character Creation` é **excluído** (não consumido pelo `stargazer` e omitido por `verify-parity.mjs`). As 13 categorias restantes são traduzidas em M3 seguindo estritamente os nomes abaixo.

| `$id` | EN `Name` | Escopo | PT-BR (Canônico) |
|---|---|---|---|
| `Starforged/Oracles/Character_Creation` | `Character Creation` | **Excluído** (não traduzir) | *(Ref.: Criação de Personagem)* |
| `Starforged/Oracles/Characters` | `Characters` | Usado (1/13) | **Personagens** |
| `Starforged/Oracles/Core` | `Core` | Usado (2/13) | **Núcleo** |
| `Starforged/Oracles/Creatures` | `Creatures` | Usado (3/13) | **Criaturas** |
| `Starforged/Oracles/Derelicts` | `Derelicts` | Usado (4/13) | **Destroços** |
| `Starforged/Oracles/Factions` | `Factions` | Usado (5/13) | **Facções** |
| `Starforged/Oracles/Location_Themes` | `Location Themes` | Usado (6/13) | **Temas de Local** |
| `Starforged/Oracles/Misc` | `Misc` | Usado (7/13) | **Diversos** |
| `Starforged/Oracles/Moves` | `Moves` | Usado (8/13) | **Movimentos** |
| `Starforged/Oracles/Planets` | `Planets` | Usado (9/13) | **Planetas** |
| `Starforged/Oracles/Settlements` | `Settlements` | Usado (10/13) | **Assentamentos** |
| `Starforged/Oracles/Space` | `Space` | Usado (11/13) | **Espaço** |
| `Starforged/Oracles/Starships` | `Starships` | Usado (12/13) | **Naves Estelares** |
| `Starforged/Oracles/Vaults` | `Vaults` | Usado (13/13) | **Cofres Precursores** |

---

## 10. Verdades do Cenário — Todas as 14 (`Setting Truths`)

| `$id` | EN `Name` | PT-BR (Canônico) |
|---|---|---|
| `Starforged/Setting_Truths/Cataclysm` | `Cataclysm` | **Cataclismo** |
| `Starforged/Setting_Truths/Exodus` | `Exodus` | **Êxodo** |
| `Starforged/Setting_Truths/Communities` | `Communities` | **Comunidades** |
| `Starforged/Setting_Truths/Iron` | `Iron` | **Ferro** |
| `Starforged/Setting_Truths/Laws` | `Laws` | **Leis** |
| `Starforged/Setting_Truths/Religion` | `Religion` | **Religião** |
| `Starforged/Setting_Truths/Magic` | `Magic` | **Magia** |
| `Starforged/Setting_Truths/Communication_and_Data` | `Communication and Data` | **Comunicação e Dados** |
| `Starforged/Setting_Truths/Medicine` | `Medicine` | **Medicina** |
| `Starforged/Setting_Truths/Artificial_Intelligence` | `Artificial Intelligence` | **Inteligência Artificial** |
| `Starforged/Setting_Truths/War` | `War` | **Guerra** |
| `Starforged/Setting_Truths/Lifeforms` | `Lifeforms` | **Formas de Vida** |
| `Starforged/Setting_Truths/Precursors` | `Precursors` | **Precursores** |
| `Starforged/Setting_Truths/Horrors` | `Horrors` | **Horrores** |

---

## 11. Termos Recorrentes do Sistema, Setor, Oráculos e UI

| English | PT-BR (Canônico) | Notas |
|---|---|---|
| `Iron Vow` | **Juramento de Ferro** | — |
| `Oracle` | **Oráculo** | — |
| `Precursor Vault` | **Cofre Precursor** | — |
| `Derelict` | **Destroço** | Consistente com a categoria `Destroços` |
| `Settlement` | **Assentamento** | — |
| `Faction` | **Facção** | — |
| `Starship` | **Nave Estelar** | — |
| `Connection` | **Conexão** | — |
| `Sighting` | **Avistamento** | `Space/Sighting` e mapa de setor |
| `Sector` | **Setor** | — |
| `The Forge` / `Forge` | **A Forja** / **Forja** | Galáxia onde o jogo se passa |
| `Starforged` | **Starforged** | Título do jogo (manter) |
| `Ironsworn` | **Ironsworn** / **Jurado de Ferro** | Título do sistema: *Ironsworn*; como substantivo para personagens que fazem juramentos (*"life as Ironsworn"*): *Jurado de Ferro* |
| `In harm's way` | **Em perigo** / **Na linha de fogo** | Expressão narrativa |
| `Delve` (verbo) | **Explorar profundamente** / **Adentrar** | Uso verbal em inglês |
| `Regions`: `Terminus`, `Outlands`, `Expanse` | **Término**, **Terras Externas**, **Vastidão** | Regiões da Forja |
| `Ask the Oracle` Odds (`Almost Certain`, `Likely`, `Fifty-fifty`, `Unlikely`, `Small Chance`, `No Roll`) | **Quase Certo**, **Provável**, **Meio a Meio**, **Improvável**, **Pequena Chance**, **Sem Rolagem** | Probabilidades de `Consultar o Oráculo` e Relógios |
| `Tension Clock` / `Clock` | **Relógio de Tensão** / **Relógio** | Desafio de Cena & UI |
| `Planet Classes`: `Desert`, `Furnace`, `Grave`, `Ice`, `Jovian`, `Jungle`, `Ocean`, `Rocky`, `Shattered`, `Tainted`, `Vital` | **Desértico**, **Fornalha**, **Túmulo**, **Gelado**, **Joviano**, **Selva**, **Oceânico**, **Rochoso**, **Fragmentado**, **Contaminado**, **Vital** | Classes planetárias |
| `Location Themes`: `Chaotic`, `Fortified`, `Haunted`, `Infested`, `Inhabited`, `Mechanical`, `Ruined`, `Sacred` | **Caótico**, **Fortificado**, **Assombrado**, **Infestado**, **Habitado**, **Mecânico**, **Arruinado**, **Sagrado** | Temas de local |
| `Derelict Zones`: `Access`, `Community`, `Engineering`, `Living`, `Medical`, `Operations`, `Production`, `Research` | **Acesso**, **Comunidade**, **Engenharia**, **Habitação**, **Médica**, **Operações**, **Produção**, **Pesquisa** | Zonas de destroço |
| `Creature Environments`: `Space`, `Interior`, `Land`, `Liquid`, `Air` | **Espaço**, **Interior**, **Terra**, **Líquido**, **Ar** | Ambientes de criaturas |
| `Asset Inputs`: `Name`, `One`, `Two`, `Ideology`, `Linked Stat`, `Last of`, `Expertise`, `Bond-mate`, `Identifier`, `Victory Marks`; (habilidades): `Stained reputation`, `Notable foe or force tracks you down`, `Relic` | **Nome**, **Um**, **Dois**, **Ideologia**, **Atributo Vinculado**, **Último de**, **Especialidade**, **Parceiro de Vínculo**, **Identificador**, **Marcas de Vitória**; **Reputação manchada**, **Inimigo ou força notável rastreia você**, **Relíquia** | Entradas das cartas de Ativo e habilidades (`Marked`, `Fugitive`, `Vestige`) |
| `Custom Stat`: `Challenge Rank`, `Time gap` | **Nível de Desafio**, **Intervalo temporal** | `Develop Your Relationship` (`Starforged/Moves/Connection/Develop_Your_Relationship` → `Challenge Rank`), `Looper` (`Time gap`) |
