import type { LucideIcon } from "lucide-react";
import {
  Trophy,
  Flame,
  Boxes,
  Crown,
  Swords,
  Grid3x3,
  Activity,
  Search,
  HelpCircle,
  Target,
  Medal,
  Zap,
  ShoppingBag,
  Sunrise,
  Gauge,
  Star,
  Lock,
} from "lucide-react";
import { Rarity } from "./shop-data";

export type Achievement = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  rarity: Rarity;
  unlocked: boolean;
  unlockedLabel?: string;
  unlockHint?: string;
};

export const achievements: Achievement[] = [
  { id: "a1", label: "Primeira Vitória", description: "Vença sua primeira partida em qualquer jogo.", icon: Trophy, rarity: "Comum", unlocked: false, unlockHint: "Venca uma partida em qualquer jogo" },
  { id: "a2", label: "Invencível x5", description: "Vença 5 partidas seguidas sem perder.", icon: Flame, rarity: "Raro", unlocked: false, unlockHint: "Venca 5 partidas seguidas" },
  { id: "a3", label: "Gênio do 2048", description: "Alcance a peça 2048 pela primeira vez.", icon: Boxes, rarity: "Raro", unlocked: false, unlockHint: "Alcance a peça 2048" },
  { id: "a4", label: "Estrategista da Dama", description: "Vença 10 partidas de Dama Elite.", icon: Crown, rarity: "Épico", unlocked: false, unlockHint: "Venca 10 partidas de Dama Elite" },
  { id: "a5", label: "100 Partidas", description: "Jogue 100 partidas na ArcadeX.", icon: Swords, rarity: "Raro", unlocked: false, unlockHint: "Jogue 100 partidas" },
  { id: "a6", label: "Mestre da Velha", description: "Vença 10 partidas de Jogo da Velha X.", icon: Grid3x3, rarity: "Comum", unlocked: false, unlockHint: "Vença 10 partidas de Jogo da Velha X" },
  { id: "a7", label: "Sobrevivente do Snake", description: "Alcance 50 pontos em uma partida de Snake Neon.", icon: Activity, rarity: "Raro", unlocked: false, unlockHint: "Alcance 50 pontos em uma partida de Snake Neon" },
  { id: "a8", label: "Caçador de Palavras", description: "Complete 15 partidas de Caça-Palavras Rush.", icon: Search, rarity: "Comum", unlocked: false, unlockHint: "Complete 15 partidas de Caça-Palavras Rush" },
  { id: "a9", label: "Rei do Quiz", description: "Vença 5 partidas seguidas de Quiz Battle.", icon: HelpCircle, rarity: "Épico", unlocked: false, unlockHint: "Vença 5 partidas seguidas de Quiz Battle" },
  { id: "a10", label: "Recordista do dia", description: "Fique em 1º lugar no ranking diário de algum jogo.", icon: Target, rarity: "Raro", unlocked: false, unlockHint: "Fique em 1º no ranking diário de algum jogo" },
  { id: "a11", label: "Top 10 semanal", description: "Termine a semana entre os 10 melhores.", icon: Medal, rarity: "Épico", unlocked: false, unlockHint: "Termine a semana entre os 10 melhores no ranking" },
  { id: "a12", label: "Sequência Relâmpago", description: "Vença 3 partidas de Reflex Arena seguidas.", icon: Zap, rarity: "Raro", unlocked: false, unlockHint: "Vença 3 partidas de Reflex Arena seguidas" },
  { id: "a13", label: "Colecionador", description: "Possua 5 itens cosméticos na loja.", icon: ShoppingBag, rarity: "Raro", unlocked: false, unlockHint: "Compre 5 itens na loja da ArcadeX" },
  { id: "a14", label: "Madrugador", description: "Jogue antes das 8h por 5 dias.", icon: Sunrise, rarity: "Comum", unlocked: false, unlockHint: "Jogue antes das 8h em 5 dias diferentes" },
  { id: "a15", label: "Velocista", description: "Reaja em menos de 300ms no Reflex Arena.", icon: Gauge, rarity: "Épico", unlocked: false, unlockHint: "Reaja em menos de 300ms no Reflex Arena" },
  { id: "a16", label: "Lendário", description: "Alcance o nível 50 na ArcadeX.", icon: Star, rarity: "Lendário", unlocked: false, unlockHint: "Alcance o nível 50" },
];

export const lockedIcon = Lock;
export const fallbackAchievementIcon = Star;

export function getAchievementIcon(id: string) {
  return achievements.find((achievement) => achievement.id === id)?.icon ?? fallbackAchievementIcon;
}
