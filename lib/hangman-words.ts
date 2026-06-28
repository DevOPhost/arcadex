export type WordCategory = {
  id: string;
  label: string;
  words: string[];
};

export const wordCategories: WordCategory[] = [
  {
    id: "cotidiano",
    label: "Cotidiano",
    words: [
      "CADEIRA", "JANELA", "CADERNO", "CHUVEIRO", "MERCADO", "BICICLETA",
      "MOCHILA", "LANTERNA", "TRAVESSEIRO", "GARRAFA", "RELOGIO", "COZINHA",
    ],
  },
  {
    id: "comidas",
    label: "Comidas",
    words: [
      "PIPOCA", "LASANHA", "PASTEL", "SORVETE", "FEIJOADA", "TAPIOCA",
      "MELANCIA", "ABACAXI", "MORANGO", "CHOCOLATE", "MACARRAO", "PANQUECA",
    ],
  },
  {
    id: "animais",
    label: "Animais",
    words: [
      "GOLFINHO", "TARTARUGA", "CAMALEAO", "ELEFANTE", "BORBOLETA", "CANGURU",
      "CAPIVARA", "PANTERA", "CORUJA", "TUCANO", "BALEIA", "FORMIGA",
    ],
  },
  {
    id: "paises",
    label: "Países",
    words: [
      "PORTUGAL", "ARGENTINA", "JAPAO", "CANADA", "EGITO", "NORUEGA",
      "BRASIL", "FRANCA", "ESPANHA", "MEXICO", "CHILE", "ITALIA",
    ],
  },
  {
    id: "esportes",
    label: "Esportes",
    words: [
      "BASQUETE", "NATACAO", "CICLISMO", "ATLETISMO", "GINASTICA", "SURFE",
      "FUTEBOL", "VOLEI", "TENIS", "CORRIDA", "ESCALADA", "HANDEBOL",
    ],
  },
  {
    id: "natureza",
    label: "Natureza",
    words: [
      "FLORESTA", "CACHOEIRA", "MONTANHA", "OCEANO", "DESERTO", "VULCAO",
      "ARCOIRIS", "TEMPESTADE", "PLANETA", "ESTRELA", "CERRADO", "LAGOA",
    ],
  },
];

export function randomWord(category: WordCategory): string {
  return category.words[Math.floor(Math.random() * category.words.length)];
}
