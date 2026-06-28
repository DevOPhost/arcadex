# Relatorio da macrofase backend Supabase

## Status atual

O ArcadeX ja tem base real Supabase para:

- Auth;
- profiles;
- partidas;
- recordes;
- XP, level e X-Coins;
- ranking geral, por jogo e por vitorias;
- ranking semanal, mensal e sequencia via migration 007;
- loja e inventario;
- missoes dinamicas;
- conquistas dinamicas;
- admin funcional para jogos, usuarios, loja, missoes, conquistas e seguranca.

Nenhuma credencial real foi documentada.

## SQLs aplicados

Ordem ja validada no Supabase real:

1. `database/migrations/001_initial_schema.sql`
2. `database/migrations/002_progression_and_rankings.sql`
3. `database/migrations/003_public_api_permissions.sql`
4. `database/migrations/004_service_role_permissions.sql`
5. `database/migrations/005_shop_inventory.sql`
6. `database/migrations/006_missions_achievements_admin.sql`
7. `database/seed/001_games.sql`
8. `database/seed/002_shop_items.sql`
9. `database/seed/003_missions.sql`
10. `database/seed/004_achievements.sql`

## SQL novo desta macrofase

Criado e pronto para aplicar:

- `database/migrations/007_security_anticheat_rankings.sql`

Depois de aplicar a 007, rode:

```bash
npm run smoke:security
```

## Validacao real

Validado com Supabase real:

- `shop_items`: 16 itens;
- `missions`: 8 missoes;
- `achievements`: 16 conquistas;
- `ensure_default_inventory`: ok;
- `purchase_shop_item`: ok;
- `equip_shop_item`: ok;
- `ensure_user_missions`: ok;
- `record_match`: ok;
- `record_match` retorna `missionsProgress`;
- `record_match` retorna `unlockedAchievements`;
- partida real atualiza progresso de missao;
- conquistas desbloqueiam por evento real;
- `claim_mission` resgata recompensa uma unica vez por periodo;
- resgate de missao aplica XP e X-Coins no servidor;
- usuario comum retorna `has_role('admin') = false`;
- usuario sem sessao recebe `401` nas APIs admin;
- `/loja`, `/missoes` e `/conquistas` respondem sem login com fallback;
- `/perfil` e `/admin` sem login redirecionam para `/login`.

Ainda falta validar no Supabase real depois de rodar a migration 007:

- `game_security_rules` com pelo menos 18 regras;
- `security_events`;
- partida aceita com `securityReview.status = accepted`;
- score impossivel rejeitado/quarentenado sem XP, X-Coins, ranking, missoes ou conquistas;
- ranking semanal real via `get_period_ranking('weekly')`;
- ranking mensal real via `get_period_ranking('monthly')`;
- ranking de sequencia real via `get_streak_ranking`;
- revisao em `/admin/seguranca`.

## Rotas e APIs

Partidas:

- `POST /api/matches`

Loja:

- `GET /api/shop`
- `POST /api/shop/purchase`
- `POST /api/shop/equip`

Missoes e conquistas:

- `GET /api/missions`
- `POST /api/missions/claim`
- `GET /api/achievements`

Admin:

- `GET /api/admin/overview`
- `GET/PATCH /api/admin/games`
- `GET/PATCH /api/admin/users`
- `GET/POST/PATCH /api/admin/shop-items`
- `GET/POST/PATCH /api/admin/missions`
- `GET/POST/PATCH /api/admin/achievements`
- `GET/PATCH /api/admin/security`

## Admin

O admin continua protegido por role `admin` ou `owner`.

Funcionalidades atuais:

- overview com contagens reais;
- listar/editar jogos reais;
- listar usuarios reais;
- promover/remover admin;
- bloquear/desbloquear usuario via `profiles.status`;
- listar/criar/editar itens da loja;
- listar/criar/editar missoes;
- listar/criar/editar conquistas;
- visualizar partidas suspeitas e eventos de seguranca;
- marcar partida como revisada;
- invalidar partida suspeita;
- registrar auditoria em alteracoes importantes.

Para promover admin:

```sql
insert into public.user_roles (user_id, role_id)
select 'COLE_O_USER_ID_AQUI'::uuid, id
from public.roles
where name = 'admin'
on conflict do nothing;
```

## Ainda usa localStorage

- fallback de recordes por jogo para visitante/sem sessao;
- fallback da loja para visitante;
- fallback de resgate local de missoes para visitante;
- preferencia de reduzir animacoes;
- notificacoes;
- placares internos de alguns jogos.

## Nova camada de seguranca

A migration 007 adiciona:

- validacao server-side por jogo;
- limites minimos e maximos de score;
- duracao minima e maxima por jogo;
- frequencia maxima de submissao;
- deteccao de score repetido;
- status `accepted`, `suspicious`, `rejected` e `invalidated`;
- flags em `matches.security_flags`;
- eventos em `security_events`;
- revokes explicitos de `EXECUTE` em RPCs sensiveis;
- bloqueio de recompensa para partidas suspeitas/rejeitadas;
- exclusao de partidas suspeitas dos rankings e das conquistas por contagem;
- verificacao de conquista por inventario apos compra;
- rankings semanal, mensal e sequencia reais.

## Ainda mockado ou pendente

- ranking semanal, mensal e sequencia continuam com fallback mockado ate a migration 007 ser aplicada;
- dados estendidos de historico/estatisticas em algumas telas;
- anti-cheat ainda e heuristico e precisa de calibracao com telemetria real;
- nao ha suite completa de testes automatizados de UI/integracao.

## Comandos finais

- `npm.cmd run lint`: passou.
- `npm.cmd run build`: passou.

## Proxima macrofase recomendada

Aplicar a migration 007 no Supabase, rodar `npm run smoke:security`, calibrar `game_security_rules` com dados reais e preparar o deploy com observabilidade/CI.
