# Guia do painel administrativo ArcadeX

## Liberar acesso

Cadastre e confirme a conta normalmente. Depois copie o UUID em Supabase > Authentication > Users e execute:

```sql
insert into public.user_roles (user_id, role_id)
select 'COLE_O_USER_ID_AQUI'::uuid, id
from public.roles
where name = 'admin'
on conflict do nothing;
```

Saia e entre novamente na aplicação. O link **Admin** aparecerá para contas `admin` ou `owner`, e o painel estará em `/admin`.

## Áreas

- **Visão geral**: jogadores, partidas do dia, catálogos, X-Coins e partidas em revisão.
- **Jogos**: nome, categoria, unidade, modo de recorde e disponibilidade.
- **Usuários**: nível, XP, saldo, partidas, bloqueio e promoção para admin.
- **Loja**: criação, preço, raridade, categoria e ativação de cosméticos.
- **Conquistas & Missões**: requisitos, metas, recompensas e disponibilidade.
- **Segurança**: partidas em quarentena, eventos anti-cheat e auditoria administrativa.

As listagens são paginadas. Alterações importantes são registradas em `admin_audit_logs`.

## Revisar segurança

1. Abra `/admin/seguranca`.
2. Confira jogo, score, duração, status e flags.
3. Use **Revisar** quando a ocorrência foi analisada.
4. Use **Invalidar** quando a partida não deve permanecer válida.
5. Consulte a auditoria na mesma tela.

Partidas `suspicious`, `rejected` e `invalidated` não entram em ranking nem geram progressão. Não use o SQL Editor para conceder XP, X-Coins ou inventário manualmente fora de um procedimento de suporte auditado.

## Cuidados operacionais

- Mantenha pelo menos uma conta `owner` de emergência.
- O painel impede autobloqueio e autorremoção da role admin.
- A API do painel só permite gerenciar a role `admin`; `owner` deve ser concedida manualmente.
- Bloqueie contas somente com evidência e registre o motivo em um processo externo até existir um campo de moderação dedicado.
- Faça backup antes de alterações em massa.
