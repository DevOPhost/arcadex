# Banco de dados do ArcadeX

Esta pasta guarda os scripts SQL para configurar o Supabase do ArcadeX. Os arquivos nao contem chaves nem credenciais; execute tudo no SQL Editor do Supabase ou por uma ferramenta de migracao conectada ao projeto.

## Ordem recomendada

Para um projeto novo, rode nesta ordem:

1. `migrations/001_initial_schema.sql`
2. `migrations/002_progression_and_rankings.sql`
3. `migrations/003_public_api_permissions.sql`
4. `migrations/004_service_role_permissions.sql`
5. `migrations/005_shop_inventory.sql`
6. `migrations/006_missions_achievements_admin.sql`
7. `migrations/007_security_anticheat_rankings.sql`
8. `migrations/008_gameplay_rewards_quality.sql`
9. `migrations/009_launch_performance_security.sql`
10. `seed/001_games.sql`
11. `seed/002_shop_items.sql`
12. `seed/003_missions.sql`
13. `seed/004_achievements.sql`
14. Crie um usuário pelo fluxo de cadastro da aplicação.
15. Se precisar liberar o admin, associe esse usuário à role `admin` manualmente.

## Loja e inventario

A migration `005_shop_inventory.sql` prepara a loja real:

- adiciona metadados publicos aos itens da loja;
- cria `x_coin_transactions` para historico de debitos/creditos;
- reforca RLS para itens, inventario e transacoes;
- cria `ensure_default_inventory()`;
- cria `purchase_shop_item(p_item_id text)`;
- cria `equip_shop_item(p_item_id text)`.

Depois dela, rode `seed/002_shop_items.sql` para inserir os 16 cosmeticos atuais da loja.

Compras e equipar itens devem passar pelas RPCs ou pelas rotas server-side da aplicacao. O client nao deve alterar `profiles.x_coins` diretamente.

## Missoes, conquistas e admin

A migration `006_missions_achievements_admin.sql` consolida a etapa de produto:

- adiciona `profiles.status` para bloqueio/desbloqueio administrativo;
- adiciona campos de requisito em `missions` e `achievements`;
- cria periodos de missoes diarias, semanais, sazonais e fixas;
- cria `ensure_user_missions()`;
- cria `claim_mission(p_mission_id text)`;
- integra progresso de missao e conquistas em `record_match`;
- prepara auditoria por `admin_audit_logs`.

Depois dela, rode:

1. `seed/003_missions.sql`
2. `seed/004_achievements.sql`

O admin funcional usa as APIs server-side da aplicacao e registra auditoria em alteracoes importantes.

## Seguranca, anti-cheat e rankings completos

A migration `007_security_anticheat_rankings.sql` adiciona a camada de seguranca:

- colunas de validacao em `matches`;
- tabela `game_security_rules`;
- tabela `security_events`;
- validacao transacional em `record_match`;
- quarentena/rejeicao de partidas suspeitas;
- endurecimento de `GRANT`/`REVOKE` para RPCs sensiveis;
- rankings semanal, mensal e sequencia reais;
- exclusao de partidas suspeitas de XP, moedas, ranking, missoes e conquistas;
- verificacao de conquista por inventario apos compra;
- area admin `/admin/seguranca` para revisar eventos.

Depois de rodar a `007`, execute:

```bash
npm run smoke:security
```

## Recompensas de jogabilidade

A migration `008_gameplay_rewards_quality.sql` atualiza `arcadex_match_rewards`:

- vitória concede mais XP e X-Coins;
- empate também concede X-Coins;
- derrota concede uma pequena quantidade de X-Coins;
- partida concluída sem resultado explícito também concede recompensa;
- bônus de novo recorde continua existindo;
- partidas suspeitas/rejeitadas continuam sem recompensa porque `record_match` retorna antes de chamar a função de recompensas.

Em uma base que já recebeu as migrations `001` a `007` e os seeds `001` a `004`, não rerode tudo: aplique `008` e `009`, nessa ordem, e depois execute os testes.

## Performance e endurecimento de lançamento

A migration `009_launch_performance_security.sql`:

- adiciona contexto agregado para navbar e middleware;
- agrega os KPIs do overview administrativo em uma única RPC;
- exige duração e contexto nas partidas;
- valida velocidade de score e contagem de eventos do client;
- preserva as verificações de frequência, repetição e limites por jogo;
- restringe as novas RPCs ao papel correto.

Como a `009` já foi aplicada no projeto atual, não há outro SQL pendente nesta fase. Depois dela, execute:

```bash
npm run test:games
npm run smoke:security
```
