insert into public.achievements (
  id,
  title,
  description,
  rarity,
  active,
  requirement_type,
  requirement_value,
  game_id,
  metadata
)
values
  (
    'a1',
    'Primeira Vitoria',
    'Venca sua primeira partida em qualquer jogo.',
    'Comum',
    true,
    'first_win',
    1,
    null,
    '{"icon":"Trophy","hint":"Venca uma partida em qualquer jogo"}'::jsonb
  ),
  (
    'a2',
    'Invencivel x5',
    'Venca 5 partidas na ArcadeX.',
    'Raro',
    true,
    'win_count',
    5,
    null,
    '{"icon":"Flame","hint":"Venca 5 partidas"}'::jsonb
  ),
  (
    'a3',
    'Genio do 2048',
    'Alcance 2048 pontos ou mais no 2048 Evolution.',
    'Raro',
    true,
    'score_at_least',
    2048,
    '2048-evolution',
    '{"icon":"Boxes","hint":"Alcance 2048 pontos no 2048 Evolution"}'::jsonb
  ),
  (
    'a4',
    'Estrategista da Dama',
    'Venca 10 partidas de Dama Elite.',
    'Épico',
    true,
    'game_win_count',
    10,
    'dama-elite',
    '{"icon":"Crown","hint":"Venca 10 partidas de Dama Elite"}'::jsonb
  ),
  (
    'a5',
    '100 Partidas',
    'Jogue 100 partidas na ArcadeX.',
    'Raro',
    true,
    'match_count',
    100,
    null,
    '{"icon":"Swords","hint":"Jogue 100 partidas"}'::jsonb
  ),
  (
    'a6',
    'Mestre da Velha',
    'Venca 10 partidas de Jogo da Velha X.',
    'Comum',
    true,
    'game_win_count',
    10,
    'jogo-da-velha-x',
    '{"icon":"Grid3x3","hint":"Venca 10 partidas de Jogo da Velha X"}'::jsonb
  ),
  (
    'a7',
    'Sobrevivente do Snake',
    'Alcance 50 pontos em uma partida de Snake Neon.',
    'Raro',
    true,
    'score_at_least',
    50,
    'snake-neon',
    '{"icon":"Activity","hint":"Alcance 50 pontos em uma partida de Snake Neon"}'::jsonb
  ),
  (
    'a8',
    'Cacador de Palavras',
    'Complete 15 partidas de Caca-Palavras Rush.',
    'Comum',
    true,
    'game_match_count',
    15,
    'caca-palavras-rush',
    '{"icon":"Search","hint":"Complete 15 partidas de Caca-Palavras Rush"}'::jsonb
  ),
  (
    'a9',
    'Rei do Quiz',
    'Venca 5 partidas de Quiz Battle.',
    'Épico',
    true,
    'game_win_count',
    5,
    'quiz-battle',
    '{"icon":"HelpCircle","hint":"Venca 5 partidas de Quiz Battle"}'::jsonb
  ),
  (
    'a10',
    'Recordista do dia',
    'Bata um novo recorde pessoal em qualquer jogo.',
    'Raro',
    true,
    'new_record',
    1,
    null,
    '{"icon":"Target","hint":"Bata um novo recorde pessoal"}'::jsonb
  ),
  (
    'a11',
    'Top 10 semanal',
    'Alcance o nivel 10 na ArcadeX.',
    'Épico',
    true,
    'level_at_least',
    10,
    null,
    '{"icon":"Medal","hint":"Alcance o nivel 10"}'::jsonb
  ),
  (
    'a12',
    'Sequencia Relampago',
    'Venca 3 partidas de Reflex Arena.',
    'Raro',
    true,
    'game_win_count',
    3,
    'reflex-arena',
    '{"icon":"Zap","hint":"Venca 3 partidas de Reflex Arena"}'::jsonb
  ),
  (
    'a13',
    'Colecionador',
    'Possua 5 itens cosmeticos na loja.',
    'Raro',
    true,
    'inventory_count',
    5,
    null,
    '{"icon":"ShoppingBag","hint":"Possua 5 itens cosmeticos"}'::jsonb
  ),
  (
    'a14',
    'Madrugador',
    'Jogue 5 partidas na ArcadeX.',
    'Comum',
    true,
    'match_count',
    5,
    null,
    '{"icon":"Sunrise","hint":"Jogue 5 partidas"}'::jsonb
  ),
  (
    'a15',
    'Velocista',
    'Reaja em menos de 300ms no Reflex Arena.',
    'Épico',
    true,
    'score_at_most',
    300,
    'reflex-arena',
    '{"icon":"Gauge","hint":"Reaja em menos de 300ms no Reflex Arena"}'::jsonb
  ),
  (
    'a16',
    'Lendário',
    'Alcance o nivel 50 na ArcadeX.',
    'Lendário',
    true,
    'level_at_least',
    50,
    null,
    '{"icon":"Star","hint":"Alcance o nivel 50"}'::jsonb
  )
on conflict (id) do update
set
  title = excluded.title,
  description = excluded.description,
  rarity = excluded.rarity,
  active = excluded.active,
  requirement_type = excluded.requirement_type,
  requirement_value = excluded.requirement_value,
  game_id = excluded.game_id,
  metadata = excluded.metadata,
  updated_at = now();
