# Changelog do ArcadeX

Este arquivo resume as macrofases principais do projeto em linguagem curta.
Relatorios extensos e historicos ficam em `docs/archive/`.

## Preparação de lançamento

- Migration `009_launch_performance_security.sql` aplicada e validada no Supabase real.
- Navbar e middleware reduziram consultas repetidas de sessão e roles.
- Ranking passou a carregar somente a aba selecionada, com cache HTTP.
- Admin ganhou paginação, overview agregado e consulta de auditoria.
- Partidas enviam duração, contexto e contagem de interações ao anti-cheat.
- Rate limit local protege partidas, compras, equipamentos e resgates.
- Headers de segurança e endpoint `/api/health` adicionados.
- Teste `npm run test:games` cobre os contratos dos 18 jogos.
- Textos e mensagens visíveis receberam revisão de português.

## QA visual, auth e acabamento final

- Navbar agora respeita sessao real: visitante nao ve perfil/dashboard e admin aparece apenas para `admin`/`owner`.
- Recuperacao e redefinicao de senha adicionadas com rotas publicas dedicadas.
- Paginas de Termos de Uso e Politica de Privacidade adicionadas.
- Templates de e-mail do Supabase adicionados em `docs/email-templates/`.
- Conquistas locais de fallback deixam de aparecer pre-desbloqueadas para novas contas.
- Jogos prioritarios ampliados no Game Shell para melhor uso de tela.
- Texto tecnico visivel em jogo removido da Dama Elite.

## Correção urgente de jogabilidade e recompensas

- Página individual dos jogos reorganizada para colocar a mesa em largura total como foco principal.
- Botão "Explorar jogos" da home aponta diretamente para `/jogos`.
- Jogo da Velha X ganhou dificuldades fácil, médio e difícil.
- Dama Elite ganhou captura obrigatória, sequência de capturas e feedback de movimento inválido.
- Quiz, Forca, Palavra Secreta e Caça-Palavras ganharam bases de conteúdo maiores.
- Labirinto Diário ganhou limite de 2 minutos e variação por tentativa.
- Recompensas de X-Coins recalibradas em `database/migrations/008_gameplay_rewards_quality.sql`.

## Polimento profissional de produto

- Marca ArcadeX aplicada em navbar, footer, autenticacao e favicon.
- Capas visuais autorais para os 18 jogos via `GameCoverArt`.
- Novo `GameShell` para paginas individuais de jogo, com mesa maior e HUD limpo.
- Biblioteca transformada em catalogo premium com destaque, filtros e cards com arte.
- Loja reformulada com previews cosmeticos, raridade, modo visitante e compra por conta.
- Avatar base melhorado com molduras visuais.
- Dashboard e perfil passam a exibir cosmeticos equipados.
- Conta demo pronta removida do fallback publico.
- Textos tecnicos removidos da UI publica.
- Documentacao historica movida para `docs/archive/`.

## Backend, seguranca e progressao

- Supabase Auth, profiles, partidas, recordes, XP, level e X-Coins.
- Loja, inventario, missoes, conquistas e admin conectados ao banco.
- Ranking geral, semanal, mensal, por jogo, vitorias e sequencia.
- Anti-cheat inicial com regras por jogo, flags, quarentena e eventos de seguranca.
- Admin de seguranca para revisar partidas suspeitas.
- Smoke test `npm run smoke:security`.

## Frontend estabilizado

- 18 jogos jogaveis.
- Carregamento dinamico dos jogos.
- Recordes com metadados por jogo.
- Responsividade mobile do admin.
- Suporte touch em jogos relevantes.
- Preferencia de reduzir animacoes.
