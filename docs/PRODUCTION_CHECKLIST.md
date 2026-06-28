# Checklist de produção do ArcadeX

## Banco e migrations

- [x] Aplicar migrations `001` a `009` na ordem de `database/README.md`.
- [x] Aplicar seeds `001` a `004`.
- [x] Confirmar `games = 18`, `shop_items = 16`, `missions >= 8` e `achievements >= 16`.
- [x] Confirmar `game_security_rules = 18`.
- [ ] Revisar os limites de `game_security_rules` após coletar tráfego real.
- [ ] Configurar backup e testar restauração do Supabase.
- [ ] Definir processo de rollback para migrations futuras.

## Variáveis

Configure no provedor de deploy:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` no navegador, em logs, commits ou screenshots. A Project URL deve ser a raiz `https://projeto.supabase.co`, sem `/rest/v1`.

## Auth e acesso

- [ ] Revisar confirmação de e-mail no Supabase.
- [ ] Instalar os templates de `docs/email-templates/`.
- [ ] Configurar Site URL e Redirect URLs de produção.
- [ ] Validar cadastro, confirmação, login, logout e recuperação de senha.
- [ ] Criar um usuário `owner` e guardar uma conta administrativa de emergência.
- [ ] Confirmar que usuário comum e visitante não acessam `/admin`.
- [ ] Confirmar que `profiles.status = 'blocked'` bloqueia áreas privadas.
- [ ] Ativar MFA para contas administrativas no provedor quando disponível.

## Segurança

- [x] CSP, proteção contra framing, `nosniff`, referrer policy e permissions policy configurados.
- [x] RPCs sensíveis protegidas por GRANT/RLS.
- [x] Partidas suspeitas não geram XP, X-Coins, recordes, missões, conquistas ou ranking.
- [x] Duração, contexto, velocidade de score, repetição e frequência são avaliados por jogo.
- [x] Rotas de escrita críticas têm rate limit local de primeira linha.
- [ ] Colocar rate limit distribuído na borda para produção com múltiplas instâncias.
- [ ] Revisar `/admin/seguranca`, `security_events` e auditoria regularmente.
- [ ] Configurar alertas para aumento de respostas `429`, `5xx` e partidas em quarentena.

O limitador atual usa memória do processo e não substitui Cloudflare, Vercel Firewall, Upstash ou outro armazenamento distribuído.

## Testes

Execute antes de cada release:

```bash
npm run test:games
npm run lint
npm run build
npm run smoke:security
```

`test:games` verifica os 18 contratos entre catálogo, componente, callback, import dinâmico, seed e regra anti-cheat. `smoke:security` usa um usuário temporário no Supabase real, valida progressão, score impossível, compra e rankings, e remove o usuário ao final.

Ainda é recomendado adicionar testes E2E com Playwright para jogabilidade no navegador, teclado, toque, autenticação e fluxos administrativos.

## Performance

- [x] Middleware limitado a rotas privadas.
- [x] Navbar autenticada usa contexto agregado.
- [x] Ranking carrega somente a aba selecionada e usa cache HTTP.
- [x] Admin usa paginação e overview agregado no banco.
- [x] Jogos usam carregamento dinâmico.
- [ ] Monitorar p75 de LCP, INP e TTFB após o deploy.
- [ ] Avaliar snapshots/materialized views quando rankings crescerem.

## Observabilidade

- [x] `GET /api/health` retorna estado básico sem credenciais.
- [x] Ranking e overview usam cache/telemetria HTTP adequada.
- [x] GitHub Actions executa testes, lint e build em pushes e pull requests.
- [ ] Conectar logs server-side a Sentry, Axiom, Datadog ou equivalente.
- [ ] Criar monitor externo para `/api/health`.
- [ ] Definir retenção para `matches`, `security_events` e auditoria.

## QA final

- [ ] Testar mobile e desktop: home, biblioteca, 18 jogos, ranking, loja, missões, conquistas, perfil e admin.
- [ ] Testar Chrome, Edge, Firefox e Safari.
- [ ] Testar teclado, touch, foco visível e redução de movimento.
- [ ] Confirmar estados loading, vazio, erro e fallback sem login.
- [ ] Confirmar que headers de segurança estão presentes no domínio final.
- [ ] Rodar Lighthouse e corrigir regressões críticas.

## Deploy

1. Faça push para um repositório privado ou público sem `.env.local`.
2. Importe o repositório na Vercel.
3. Configure as quatro variáveis de ambiente.
4. Defina `NEXT_PUBLIC_SITE_URL` com o domínio final.
5. Atualize URLs permitidas no Supabase Auth.
6. Faça deploy de preview e execute o QA.
7. Promova para produção e monitore `/api/health`, erros e segurança.

## Riscos conhecidos

- O client ainda informa o resultado da partida; o servidor valida plausibilidade, mas não reproduz a simulação completa de cada jogo.
- Contexto e eventos do client aumentam a detecção, mas podem ser forjados por um atacante sofisticado.
- O rate limit local não é global entre instâncias.
- Rankings por período consultam dados transacionais; alto volume pode exigir snapshots.
- A suíte dos 18 jogos valida integração estrutural, não substitui E2E de todas as mecânicas.
