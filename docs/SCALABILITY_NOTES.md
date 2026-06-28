# Notas de escalabilidade

Este documento resume os cuidados para o ArcadeX crescer sem perder organização.

## O que já está bem preparado

- Rotas separadas por domínio visual.
- Jogos isolados em `components/games/`.
- Catálogo e metadados em `lib/games-data.ts`.
- Recordes com unidade e modo explícitos.
- Jogos carregados com `next/dynamic`.
- Dados mockados centralizados.
- Hooks específicos para persistência local.
- Admin separado da experiência principal.

## O que pode virar gargalo

- Jogos muito grandes misturando UI e regra no mesmo arquivo.
- `localStorage` usado como fonte de verdade por tempo demais.
- Ranking calculado sem snapshots ou agregações.
- XP e moedas calculados no cliente.
- Falta de testes para regras de jogos.
- Admin crescendo sem logs e roles.
- Multiplayer sendo adicionado antes de estabilizar partidas e usuários.

## Como adicionar novos jogos

Ao adicionar um jogo novo, seguir um checklist mínimo:

- criar componente em `components/games/`;
- adicionar entrada em `games-data.ts`;
- definir `recordMode`;
- definir `recordUnit`;
- definir `recordLabel`;
- chamar `onGameOver` com valor coerente;
- documentar regra de pontuação;
- pensar em validação server-side futura.

Se o jogo tiver regra complexa, separar a lógica pura em módulo próprio antes que o componente cresça demais.

## Separar frontend, domínio e persistência

Hoje muitos componentes ainda chamam hooks locais diretamente. Com backend, a direção deve ser:

- componentes cuidam da UI;
- hooks cuidam de estado e chamadas;
- services cuidam de API;
- domínio define regras;
- banco guarda persistência real.

Essa separação evita que uma mudança de banco ou API obrigue a mexer em toda a interface.

## Reduzir dependência de `localStorage`

`localStorage` deve continuar apenas para:

- preferências locais;
- cache não crítico;
- fallback offline;
- estado temporário.

Não deve ser fonte primária para:

- recordes;
- ranking;
- moedas;
- XP;
- conquistas;
- missões;
- roles.

## Ranking em larga escala

Ranking deve evoluir em etapas:

1. ranking por consulta simples;
2. índices por `game_id`, `period` e `score`;
3. snapshots periódicos;
4. cache para telas públicas;
5. atualização incremental quando uma partida relevante termina.

Para muitos usuários, recalcular ranking inteiro por request fica caro.

## Segurança de pontuação

Como os jogos rodam no cliente, qualquer score pode ser manipulado. O backend deve:

- validar limites plausíveis por jogo;
- registrar duração da partida;
- aplicar rate limiting;
- recusar valores impossíveis;
- recalcular parte das regras quando viável;
- marcar suspeitas;
- nunca confiar em XP/moedas enviados pelo cliente.

## Preparação para multiplayer

Multiplayer só deve entrar depois de:

- autenticação real;
- perfis reais;
- partidas persistidas;
- regras dos jogos mais separadas da UI;
- camada realtime definida;
- reconexão e timeout pensados.

Começar por salas simples é melhor do que tentar multiplayer competitivo completo de primeira.

## Boas práticas para manter qualidade

- Documentar decisões importantes.
- Evitar refatorações grandes misturadas com feature.
- Manter lint e build sempre verdes.
- Escrever nomes claros, sem abstrações vazias.
- Centralizar regras compartilhadas.
- Adicionar testes quando uma regra puder quebrar ranking, XP ou moedas.
- Manter textos da UI honestos sobre o que é protótipo e o que é real.
- Preferir evolução incremental a reescrita.
