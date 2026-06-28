import type { LucideIcon } from "lucide-react";
import { UserCircle, Frame, Palette, LayoutGrid, PartyPopper, Sparkles, Award, BadgeCheck, Image as ImageIcon } from "lucide-react";
import { Accent } from "./games-data";

export type ShopCategory =
  | "Avatar"
  | "Moldura"
  | "Tema de perfil"
  | "Tema de tabuleiro"
  | "Efeito de vitória"
  | "Badge especial"
  | "Fundo de perfil";

export type Rarity = "Comum" | "Raro" | "Épico" | "Lendário";

export type ShopItem = {
  id: string;
  name: string;
  category: ShopCategory;
  rarity: Rarity;
  price: number;
  accent: Accent;
  icon: LucideIcon;
  description: string;
  ownedByDefault?: boolean;
};

export const shopCategories: ShopCategory[] = [
  "Avatar",
  "Moldura",
  "Tema de perfil",
  "Tema de tabuleiro",
  "Efeito de vitória",
  "Badge especial",
  "Fundo de perfil",
];

export const shopItems: ShopItem[] = [
  { id: "av-nebulosa", name: "Avatar Nebulosa", category: "Avatar", rarity: "Raro", price: 400, accent: "violet", icon: UserCircle, description: "Um avatar com gradiente de nebulosa roxa." },
  { id: "av-pixel-dourado", name: "Avatar Pixel Dourado", category: "Avatar", rarity: "Épico", price: 900, accent: "amber", icon: UserCircle, description: "Estilo pixel art em tom dourado fosco." },
  { id: "av-ronin-neon", name: "Avatar Ronin Neon", category: "Avatar", rarity: "Lendário", price: 1800, accent: "cyan", icon: UserCircle, description: "Silhueta neon de edição limitada da Temporada 01." },
  { id: "mol-circuito", name: "Moldura Circuito", category: "Moldura", rarity: "Comum", price: 150, accent: "cyan", icon: Frame, description: "Linhas de circuito contornando seu avatar.", ownedByDefault: true },
  { id: "mol-chamas", name: "Moldura Chamas Roxas", category: "Moldura", rarity: "Raro", price: 500, accent: "violet", icon: Frame, description: "Chamas neon animadas nas bordas do avatar." },
  { id: "mol-coroa", name: "Moldura Coroa de Ouro", category: "Moldura", rarity: "Lendário", price: 2000, accent: "amber", icon: Frame, description: "Reservada para o topo do ranking geral." },
  { id: "tema-synthwave", name: "Tema Synthwave", category: "Tema de perfil", rarity: "Raro", price: 600, accent: "violet", icon: Palette, description: "Gradientes roxo e rosa para o seu perfil." },
  { id: "tema-cyber-cyan", name: "Tema Cyber Cyan", category: "Tema de perfil", rarity: "Comum", price: 250, accent: "cyan", icon: Palette, description: "Um visual mais frio e tecnológico para o perfil." },
  { id: "tab-holograma", name: "Tabuleiro Holograma", category: "Tema de tabuleiro", rarity: "Raro", price: 550, accent: "cyan", icon: LayoutGrid, description: "Peças com efeito holográfico nos jogos de tabuleiro." },
  { id: "tab-vulcanico", name: "Tabuleiro Vulcânico", category: "Tema de tabuleiro", rarity: "Épico", price: 850, accent: "amber", icon: LayoutGrid, description: "Texturas de lava para Dama Elite e Xadrez Rápido." },
  { id: "efeito-confete", name: "Confete Neon", category: "Efeito de vitória", rarity: "Comum", price: 200, accent: "violet", icon: PartyPopper, description: "Confete neon discreto ao vencer uma partida." },
  { id: "efeito-explosao", name: "Explosão Dourada", category: "Efeito de vitória", rarity: "Épico", price: 950, accent: "amber", icon: Sparkles, description: "Uma explosão dourada de tela inteira ao vencer." },
  { id: "badge-fundador", name: "Badge Fundador", category: "Badge especial", rarity: "Lendário", price: 1200, accent: "amber", icon: Award, description: "Concedida a quem jogou na Temporada 01.", ownedByDefault: true },
  { id: "badge-sequencia", name: "Badge Sequência de Fogo", category: "Badge especial", rarity: "Raro", price: 450, accent: "violet", icon: BadgeCheck, description: "Para quem mantém sequências de vitórias." },
  { id: "fundo-nebulosa", name: "Fundo Nebulosa Roxa", category: "Fundo de perfil", rarity: "Raro", price: 500, accent: "violet", icon: ImageIcon, description: "Plano de fundo animado para o seu perfil." },
  { id: "fundo-grade", name: "Fundo Grade Cyan", category: "Fundo de perfil", rarity: "Comum", price: 200, accent: "cyan", icon: ImageIcon, description: "Uma grade neon sutil atrás do seu avatar." },
];

export function getShopItem(id: string) {
  return shopItems.find((i) => i.id === id);
}
