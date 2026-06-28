# Plano de backend do ArcadeX

Este documento planeja o backend do ArcadeX sem implementar código agora. A intenção é deixar claro como transformar o frontend atual em uma plataforma real, com autenticação, banco, partidas, ranking, XP, X-Coins, missões, conquistas, loja e admin.

## Opções avaliadas

### Supabase

Supabase entrega PostgreSQL, Auth, Row Level Security, Storage, Edge Functions e Realtime em um pacote integrado.

Vantagens:

- implementação inicial rápida;
- Auth pronta;
- PostgreSQL real;
- Row Level Security nativa;
- Realtime útil para ranking, presença e multiplayer simples;
- bom custo inicial;
- integração boa com Next.js.

Desvantagens:

- exige cuidado com políticas RLS;
- regras complexas podem pedir funções SQL ou backend complementar;
- parte da arquitetura fica acoplada ao ecossistema Supabase.

### Next.js Route Handlers + Prisma + PostgreSQL

Essa abordagem usa o próprio Next.js para APIs, Prisma para modelagem e PostgreSQL em um provedor como Neon, Railway ou Render.

Vantagens:

- controle alto da camada de backend;
- schema bem versionado;
- boa experiência com TypeScript;
- lógica server-side explícita;
- portabilidade maior.

Desvantagens:

- autenticação precisa ser escolhida e integrada;
- realtime e multiplayer exigem solução adicional;
- mais trabalho operacional;
- mais decisões no começo.

### Neon

Neon é uma boa opção de PostgreSQL serverless.

Vantagens:

- PostgreSQL gerenciado;
- bom plano inicial;
- branching de banco;
- combina bem com Prisma e Next.js.

Desvantagens:

- não resolve Auth sozinho;
- não entrega realtime/multiplayer;
- precisa de backend separado.

### Railway

Railway é bom para subir backend, workers e banco com menos fricção.

Vantagens:

- deploy simples;
- bom para APIs Node;
- banco e serviços no mesmo ambiente;
- flexível.

Desvantagens:

- custo pode crescer;
- exige mais operação que Supabase;
- Auth e realtime ficam por conta da aplicação.

### Render

Render funciona bem para APIs tradicionais e serviços persistentes.

Vantagens:

- deploy previsível;
- bom para backend Node;
- serviços separados;
- adequado para workers.

Desvantagens:

- plano gratuito/baixo pode ter latência;
- Auth e realtime não vêm prontos;
- setup inicial maior.

## Recomendação

Para o ArcadeX, a melhor abordagem inicial é **Supabase**.

Motivo: o projeto precisa validar produto e dados reais antes de uma arquitetura muito pesada. Supabase acelera autenticação, banco, roles, Row Level Security e realtime. Isso permite transformar o frontend em produto real com menos infraestrutura inicial.

Uma abordagem madura pode ser híbrida:

- Supabase para Auth, PostgreSQL, RLS e Realtime;
- Next.js Route Handlers para regras de domínio que não devem ficar no cliente;
- funções/SQL para atualizações transacionais de ranking, XP, moedas e conquistas.

Se no futuro o produto exigir mais controle, a base PostgreSQL facilita migração gradual.

## Implementação inicial adicionada

A primeira macrofase de backend já iniciou essa recomendação com Supabase:

- dependências `@supabase/supabase-js` e `@supabase/ssr`;
- `.env.example` com URL e chave pública do Supabase;
- clientes Supabase para browser, server components, route handlers e middleware;
- migration SQL inicial em `database/migrations/001_initial_schema.sql`;
- seed dos 18 jogos em `database/seed/001_games.sql`;
- autenticação real em login/cadastro;
- middleware de rotas privadas e admin por role;
- endpoint `POST /api/matches`;
- função SQL `record_match` para gravar partidas e atualizar recordes;
- fallback local preservado para ambientes sem Supabase.

O guia operacional dessa base está em [Setup Supabase](SUPABASE_SETUP.md).

## Arquitetura backend proposta

### Autenticação

- Supabase Auth com e-mail/senha.
- OAuth opcional depois.
- Sessão integrada ao Next.js.
- Middleware para proteger rotas privadas.
- Admin protegido por roles.

### Usuários e perfis

Separar autenticação de perfil público:

- Auth guarda identidade;
- `profiles` guarda nome, handle, avatar, bio, nível, XP e preferências públicas.

### Jogos

O catálogo pode começar no código, mas deve existir também no banco para:

- status publicado/oculto;
- metadados editáveis;
- regras de ranking;
- flags de destaque;
- dados administrativos.

### Partidas

Cada partida finalizada deve gerar um evento no backend:

- usuário;
- jogo;
- score;
- unidade;
- resultado;
- duração;
- data;
- metadados mínimos para auditoria.

### Recordes

`user_game_records` guarda o melhor resultado de cada usuário por jogo. O backend decide se atualiza com base em `recordMode` e `recordUnit`.

### Ranking

Ranking pode começar calculado sob demanda, mas deve evoluir para snapshots:

- geral;
- por jogo;
- semanal;
- mensal;
- temporadas.

Para escala, ranking não deve depender de varrer todas as partidas em tempo real a cada request.

### XP e níveis

XP deve ser calculado no servidor. A regra pode considerar:

- partida concluída;
- vitória;
- novo recorde;
- missão concluída;
- limite diário anti-farm.

### X-Coins

X-Coins precisam ser transacionais:

- crédito por missão/recompensa;
- débito por compra;
- histórico auditável;
- nunca confiar no saldo enviado pelo cliente.

### Missões

Missões devem ter:

- frequência;
- janela de reset;
- progresso por usuário;
- claim controlado no servidor;
- recompensa aplicada uma única vez.

### Conquistas

Conquistas devem ser desbloqueadas por eventos:

- primeira vitória;
- recorde específico;
- quantidade de partidas;
- sequência;
- coleção de itens;
- ranking.

### Loja e inventário

A loja deve ter catálogo server-side e inventário por usuário:

- itens ativos/inativos;
- preço;
- raridade;
- categoria;
- itens equipados;
- histórico de aquisição.

### Roles e admin

Roles devem ser explícitas:

- user;
- moderator;
- admin;
- owner.

O admin precisa registrar ações importantes em logs de auditoria.

### Proteção contra trapaças

Não existe anti-cheat perfeito em jogo client-side, mas dá para reduzir abuso:

- validar formato e limites de score por jogo;
- limitar frequência de submissões;
- registrar duração da partida;
- comparar score com tempo mínimo plausível;
- bloquear submissões repetidas suspeitas;
- marcar partidas para revisão;
- nunca aceitar XP/moedas calculados pelo cliente.

## Modelagem inicial

### `profiles`

Guarda dados públicos e progresso agregado do usuário.

Campos principais:

- `id`;
- `user_id`;
- `display_name`;
- `handle`;
- `avatar_url`;
- `bio`;
- `level`;
- `xp`;
- `x_coins`;
- `created_at`;
- `updated_at`.

### `games`

Catálogo de jogos.

Campos principais:

- `id`;
- `slug`;
- `name`;
- `category`;
- `description`;
- `record_mode`;
- `record_unit`;
- `status`;
- `featured`;
- `created_at`;
- `updated_at`.

### `matches`

Registro de partidas.

Campos principais:

- `id`;
- `user_id`;
- `game_id`;
- `score_value`;
- `score_unit`;
- `result`;
- `duration_ms`;
- `metadata`;
- `created_at`;

### `user_game_records`

Melhor recorde por usuário e jogo.

Campos principais:

- `id`;
- `user_id`;
- `game_id`;
- `best_value`;
- `record_unit`;
- `matches_count`;
- `updated_at`.

### `ranking_snapshots`

Ranking materializado por período.

Campos principais:

- `id`;
- `period`;
- `game_id`;
- `user_id`;
- `score_value`;
- `position`;
- `starts_at`;
- `ends_at`;
- `created_at`.

### `achievements`

Catálogo de conquistas.

Campos principais:

- `id`;
- `slug`;
- `title`;
- `description`;
- `rarity`;
- `condition_type`;
- `condition_value`;
- `active`;

### `user_achievements`

Conquistas desbloqueadas por usuário.

Campos principais:

- `id`;
- `user_id`;
- `achievement_id`;
- `unlocked_at`;

### `missions`

Catálogo de missões.

Campos principais:

- `id`;
- `slug`;
- `title`;
- `description`;
- `frequency`;
- `target_value`;
- `reward_xp`;
- `reward_x_coins`;
- `game_id`;
- `active`;

### `user_missions`

Progresso de missões por usuário e período.

Campos principais:

- `id`;
- `user_id`;
- `mission_id`;
- `progress`;
- `claimed_at`;
- `period_starts_at`;
- `period_ends_at`.

### `shop_items`

Catálogo de itens cosméticos.

Campos principais:

- `id`;
- `slug`;
- `name`;
- `category`;
- `rarity`;
- `price`;
- `active`;
- `metadata`;

### `user_inventory`

Itens possuídos/equipados.

Campos principais:

- `id`;
- `user_id`;
- `shop_item_id`;
- `equipped`;
- `acquired_at`.

### `roles`

Catálogo de roles.

Campos principais:

- `id`;
- `name`;
- `description`.

### `user_roles`

Associação entre usuários e roles.

Campos principais:

- `id`;
- `user_id`;
- `role_id`;
- `created_at`.

### `admin_audit_logs`

Registro de ações administrativas.

Campos principais:

- `id`;
- `admin_user_id`;
- `action`;
- `entity_type`;
- `entity_id`;
- `metadata`;
- `created_at`.

## Ordem recomendada de implementação

1. Supabase Auth + profiles.
2. Middleware de proteção de rotas.
3. Schema inicial.
4. API de conclusão de partida.
5. Recordes reais.
6. Ranking por jogo.
7. XP/X-Coins server-side.
8. Missões e conquistas por eventos.
9. Admin funcional.
10. Realtime/multiplayer apenas depois da base estar confiável.
