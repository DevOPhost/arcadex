# Roadmap do ArcadeX

Este roadmap organiza a evolucao do ArcadeX por fases. O projeto ja passou da etapa de prototipo frontend e agora tem uma base Supabase funcional.

## Fase 1: frontend estabilizado

Status: concluida.

- lint e build funcionando;
- recordes com metadados;
- jogos carregados dinamicamente;
- admin mobile;
- suporte touch em jogos relevantes;
- melhorias basicas de acessibilidade.

## Fase 2: documentacao e arquitetura

Status: concluida.

- arquitetura documentada;
- visao de produto;
- plano de backend;
- notas de escalabilidade;
- README atualizado.

## Fase 3: backend e autenticacao

Status: concluida e validada.

- Supabase Auth;
- profiles;
- sessao SSR;
- rotas protegidas;
- roles `user`, `moderator`, `admin`, `owner`;
- protecao de `/admin`.

## Fase 4: partidas, recordes, XP e ranking inicial

Status: concluida e validada.

- `POST /api/matches`;
- RPC `record_match`;
- partidas em `matches`;
- recordes em `user_game_records`;
- XP, level e X-Coins no servidor;
- ranking geral, por jogo e por vitorias.

## Fase 5: loja, inventario e X-Coins server-side

Status: concluida e validada.

- `shop_items` com 16 itens;
- `user_inventory`;
- `x_coin_transactions`;
- compra transacional;
- equipar item por categoria;
- fallback local para visitante.

## Fase 6: missoes e conquistas dinamicas

Status: concluida e validada.

- `missions` com 8 missoes iniciais;
- `achievements` com 16 conquistas iniciais;
- `ensure_user_missions`;
- `claim_mission`;
- progresso de missao apos partida;
- conquistas desbloqueadas por evento real;
- recompensas de missao aplicadas no servidor.

## Fase 7: admin funcional

Status: concluida em base minima funcional.

- overview real;
- CRUD/edicao de jogos;
- gestao de usuarios;
- promover/remover admin;
- bloquear/desbloquear usuario;
- CRUD de loja;
- CRUD de missoes;
- CRUD de conquistas;
- logs de auditoria para alteracoes importantes.

## Fase 8: testes, seguranca e anti-cheat

Status: base implementada e validada com as migrations `007` e `009`.

- migration `007_security_anticheat_rankings.sql`;
- regras server-side por jogo em `game_security_rules`;
- flags de validacao em `matches`;
- eventos em `security_events`;
- quarentena/rejeicao de partidas suspeitas;
- bloqueio de XP, X-Coins, ranking, missoes e conquistas para partidas nao aceitas;
- admin `/admin/seguranca`;
- script `npm run smoke:security`.
- duração, contexto, eventos e velocidade de score por jogo;
- rate limit local nas rotas críticas;
- teste automatizado de contratos dos 18 jogos.

Pendencias:

- calibrar limites por jogo com telemetria real;
- adicionar rate limiting distribuído na borda;
- adicionar testes E2E de jogabilidade no navegador;
- evoluir verificacoes especificas de regra por jogo.

## Fase 9: rankings avancados e temporadas

Status: rankings avancados implementados em base inicial; temporadas pendentes.

- ranking semanal real;
- ranking mensal real;
- ranking de sequencia real;
- temporadas;
- eventos especiais;
- reset/rotacao automatica de missoes por calendario.

## Fase 10: deploy profissional e observabilidade

Status: base de aplicação pronta; infraestrutura de deploy pendente.

- deploy frontend;
- variaveis de ambiente por ambiente;
- logs e metricas;
- monitoramento de erros;
- pipeline de CI com GitHub Actions;
- backups e plano de rollback.
- endpoint `/api/health`;
- headers de segurança;
- checklist de produção.

## Fase 11: experiencia expandida

Status: futuro.

- PWA;
- sons e feedback tatil;
- notificacoes push;
- salas privadas;
- multiplayer realtime;
- recursos sociais.

## Prioridade imediata

A próxima prioridade é publicar um preview, configurar rate limit distribuído, monitoramento externo, backups e testes E2E com Playwright. A base real de Auth, profile, partidas, recordes, XP, X-Coins, loja, missões, conquistas, rankings e admin já está validada.
