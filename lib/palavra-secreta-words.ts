export const VALID_WORDS = [
  "ABRIR", "ACASO", "ACIMA", "ACENO", "AGORA", "AJUDA", "ALBUM", "ALTAR",
  "AMIGO", "AMORA", "ANDAR", "ANEXO", "ANTES", "AREIA", "AROMA", "ASSAR",
  "AVIAO", "AVISO", "BAILE", "BAIXO", "BANCO", "BARCO", "BEIJO", "BICHO",
  "BLOCO", "BOLSA", "BRAVO", "BRISA", "BROTO", "BURRO", "CAIXA", "CALMA",
  "CAMPO", "CANTO", "CARRO", "CASAL", "CASTA", "CEDER", "CERTO", "CHAVE",
  "CHEIO", "CHUVA", "CINTO", "CLARO", "CLIMA", "COBRA", "COISA", "CONTA",
  "CORAL", "CORPO", "CORTE", "COURO", "CRAVO", "CRIME", "CRISE", "CURTO",
  "CURVO", "DANCA", "DENTE", "DIETA", "DIGNO", "DISCO", "DOCES", "DUPLO",
  "ERVAS", "EXATO", "FALAR", "FALSO", "FAROL", "FELIZ", "FENDA", "FERRO",
  "FESTA", "FILHO", "FINAL", "FIRME", "FLECHA", "FLORA", "FOCAR", "FOLHA",
  "FORCA", "FORMA", "FORNO", "FORTE", "FRASE", "FREIO", "FRENTE", "FRUTA",
  "FUNDO", "FURTO", "GARRA", "GENTE", "GESTO", "GIROU", "GOSTO", "GRATO",
  "GRIPE", "GRITO", "HORAS", "HOTEL", "IDEAL", "IGUAL", "ILHAS", "IMPAR",
  "JOGAR", "JOVEM", "JULHO", "JUSTO", "LAGOA", "LANCE", "LARGO", "LASER",
  "LEITE", "LETRA", "LIMAO", "LINHA", "LIVRE", "LOCAL", "LONGE", "LUTAR",
  "MACIO", "MAGIA", "MALHA", "MANTO", "MARCA", "MARTE", "MELAO", "MENTE",
  "METAL", "METRO", "MISTO", "MOLDE", "MORAL", "MORRO", "MUNDO", "NATAL",
  "NAVIO", "NOITE", "NORTE", "NUVEM", "OBRAS", "ONCAS", "OLHAR", "ONTEM",
  "ORDEM", "OUROS", "PALCO", "PANOS", "PAPEL", "PARAR", "PARTE", "PASTA",
  "PEDAL", "PEDRA", "PEIXE", "PERTO", "PESAR", "PIANO", "PILHA", "PINHO",
  "PLANO", "PLUMA", "PONTE", "PONTO", "PORTE", "PRATO", "PRAZO", "PRETO",
  "PROVA", "QUASE", "QUEIJO", "QUEDA", "RAMOS", "RAPAZ", "REINO", "REGRA",
  "RENDA", "RETRO", "RISCO", "RITMO", "ROCHA", "ROSTO", "ROUPA", "RUMOR",
  "SABER", "SALTO", "SANTO", "SAUDE", "SELVA", "SENHA", "SERIO", "SINAL",
  "SOBRA", "SOLAR", "SONHO", "SORRI", "SORTE", "SUAVE", "SURDO", "TALCO",
  "TALHO", "TARDE", "TEMPO", "TERMO", "TERRA", "TEXTO", "TIGRE", "TOCAR",
  "TORRE", "TRATO", "TREVO", "TROCA", "TURNO", "UNIAO", "VALOR", "VENTO",
  "VERAO", "VERBO", "VERDE", "VIDRO", "VIRAR", "VISTO", "VIVER", "VOLTA",
].filter((word, index, list) => word.length === 5 && list.indexOf(word) === index);

export const WORDS_5 = VALID_WORDS;

/** Pick the word of the day deterministically from today's date. */
export function wordOfTheDay(): string {
  const now = new Date();
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return VALID_WORDS[seed % VALID_WORDS.length];
}

/** Check if a guess is acceptable (in the valid list, 5 letters). */
export function isAcceptableWord(w: string): boolean {
  const normalized = w.toUpperCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  return normalized.length === 5 && VALID_WORDS.includes(normalized);
}

export type LetterState = "correct" | "present" | "absent" | "empty";

export function evaluateGuess(
  guess: string,
  target: string
): LetterState[] {
  const normalizedGuess = guess.toUpperCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const result: LetterState[] = Array(5).fill("absent");
  const remaining = target.split("");

  for (let i = 0; i < 5; i++) {
    if (normalizedGuess[i] === target[i]) {
      result[i] = "correct";
      remaining[i] = "_";
    }
  }

  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;
    const idx = remaining.indexOf(normalizedGuess[i]);
    if (idx !== -1) {
      result[i] = "present";
      remaining[idx] = "_";
    }
  }

  return result;
}
