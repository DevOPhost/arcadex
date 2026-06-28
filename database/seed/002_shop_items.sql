insert into public.shop_items (id, name, category, rarity, price, active, description, accent, owned_by_default, metadata)
values
  ('av-nebulosa', 'Avatar Nebulosa', 'Avatar', 'Raro', 400, true, 'Um avatar com gradiente de nebulosa roxa.', 'violet', false, '{}'::jsonb),
  ('av-pixel-dourado', 'Avatar Pixel Dourado', 'Avatar', 'Épico', 900, true, 'Estilo pixel art em tom dourado fosco.', 'amber', false, '{}'::jsonb),
  ('av-ronin-neon', 'Avatar Ronin Neon', 'Avatar', 'Lendário', 1800, true, 'Silhueta neon de edição limitada da Temporada 01.', 'cyan', false, '{}'::jsonb),
  ('mol-circuito', 'Moldura Circuito', 'Moldura', 'Comum', 150, true, 'Linhas de circuito contornando seu avatar.', 'cyan', true, '{}'::jsonb),
  ('mol-chamas', 'Moldura Chamas Roxas', 'Moldura', 'Raro', 500, true, 'Chamas neon animadas nas bordas do avatar.', 'violet', false, '{}'::jsonb),
  ('mol-coroa', 'Moldura Coroa de Ouro', 'Moldura', 'Lendário', 2000, true, 'Reservada para o topo do ranking geral.', 'amber', false, '{}'::jsonb),
  ('tema-synthwave', 'Tema Synthwave', 'Tema de perfil', 'Raro', 600, true, 'Gradientes roxo e rosa para o seu perfil.', 'violet', false, '{}'::jsonb),
  ('tema-cyber-cyan', 'Tema Cyber Cyan', 'Tema de perfil', 'Comum', 250, true, 'Um visual mais frio e tecnológico para o perfil.', 'cyan', false, '{}'::jsonb),
  ('tab-holograma', 'Tabuleiro Holograma', 'Tema de tabuleiro', 'Raro', 550, true, 'Peças com efeito holográfico nos jogos de tabuleiro.', 'cyan', false, '{}'::jsonb),
  ('tab-vulcanico', 'Tabuleiro Vulcânico', 'Tema de tabuleiro', 'Épico', 850, true, 'Texturas de lava para Dama Elite e Xadrez Rápido.', 'amber', false, '{}'::jsonb),
  ('efeito-confete', 'Confete Neon', 'Efeito de vitória', 'Comum', 200, true, 'Confete neon discreto ao vencer uma partida.', 'violet', false, '{}'::jsonb),
  ('efeito-explosao', 'Explosão Dourada', 'Efeito de vitória', 'Épico', 950, true, 'Uma explosão dourada de tela inteira ao vencer.', 'amber', false, '{}'::jsonb),
  ('badge-fundador', 'Badge Fundador', 'Badge especial', 'Lendário', 1200, true, 'Concedida a quem jogou na Temporada 01.', 'amber', true, '{}'::jsonb),
  ('badge-sequencia', 'Badge Sequência de Fogo', 'Badge especial', 'Raro', 450, true, 'Para quem mantém sequências de vitórias.', 'violet', false, '{}'::jsonb),
  ('fundo-nebulosa', 'Fundo Nebulosa Roxa', 'Fundo de perfil', 'Raro', 500, true, 'Plano de fundo animado para o seu perfil.', 'violet', false, '{}'::jsonb),
  ('fundo-grade', 'Fundo Grade Cyan', 'Fundo de perfil', 'Comum', 200, true, 'Uma grade neon sutil atrás do seu avatar.', 'cyan', false, '{}'::jsonb)
on conflict (id) do update
set
  name = excluded.name,
  category = excluded.category,
  rarity = excluded.rarity,
  price = excluded.price,
  active = excluded.active,
  description = excluded.description,
  accent = excluded.accent,
  owned_by_default = excluded.owned_by_default,
  metadata = excluded.metadata,
  updated_at = now();
