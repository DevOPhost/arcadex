# Templates de e-mail da ArcadeX

Use estes arquivos no Supabase Dashboard em Authentication > Email Templates.

Mapeamento sugerido:

- Confirm signup: `confirm-signup.html`
- Reset password: `reset-password.html`
- Magic link: `magic-link.html`
- Change email address: `change-email.html`
- Invite user: `invite.html`

Os templates usam `{{ .ConfirmationURL }}`, que e a variavel padrao do Supabase
para o link de acao. Para recuperacao de senha, configure o redirect da aplicacao
para `/redefinir-senha`.

Checklist:

- Adicione a URL de producao em Authentication > URL Configuration.
- Inclua `/redefinir-senha` em Redirect URLs.
- Teste cadastro, confirmacao e recuperacao antes de abrir a plataforma.
- Nao coloque chaves ou tokens manuais dentro dos templates.
