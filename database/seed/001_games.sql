insert into public.games (id, name, category, record_mode, record_unit, active)
values
  ('jogo-da-velha-x', 'Jogo da Velha X', 'Estratégia', 'max', 'wins', true),
  ('dama-elite', 'Dama Elite', 'Estratégia', 'max', 'wins', true),
  ('xadrez-rapido', 'Xadrez Rápido', 'Estratégia', 'max', 'puzzles', true),
  ('forca-challenge', 'Forca Challenge', 'Palavras', 'max', 'streak', true),
  ('memoria-quest', 'Memória Quest', 'Raciocínio', 'max', 'score', true),
  ('snake-neon', 'Snake Neon', 'Arcade', 'max', 'score', true),
  ('2048-evolution', '2048 Evolution', 'Raciocínio', 'max', 'score', true),
  ('campo-minado-cyber', 'Campo Minado Cyber', 'Raciocínio', 'min', 'seconds', true),
  ('lig4-turbo', 'Lig 4 Turbo', 'Estratégia', 'max', 'wins', true),
  ('batalha-naval-radar', 'Batalha Naval Radar', 'Estratégia', 'min', 'shots', true),
  ('quiz-battle', 'Quiz Battle', 'Palavras', 'max', 'score', true),
  ('caca-palavras-rush', 'Caça-Palavras Rush', 'Palavras', 'min', 'seconds', true),
  ('pontinhos-arena', 'Pontinhos Arena', 'Estratégia', 'max', 'wins', true),
  ('resta-um-journey', 'Resta Um Journey', 'Raciocínio', 'min', 'pieces', true),
  ('labirinto-diario', 'Labirinto Diário', 'Raciocínio', 'min', 'seconds', true),
  ('palavra-secreta-x', 'Palavra Secreta X', 'Palavras', 'max', 'streak', true),
  ('reflex-arena', 'Reflex Arena', 'Arcade', 'min', 'milliseconds', true),
  ('torre-de-blocos', 'Torre de Blocos', 'Arcade', 'max', 'blocks', true)
on conflict (id) do update
set
  name = excluded.name,
  category = excluded.category,
  record_mode = excluded.record_mode,
  record_unit = excluded.record_unit,
  active = excluded.active,
  updated_at = now();
