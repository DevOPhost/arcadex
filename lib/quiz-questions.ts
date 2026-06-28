export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  category: string;
};

export const quizQuestions: QuizQuestion[] = [
  { question: "Qual é a capital do Brasil?", options: ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador"], correct: 2, category: "Geografia" },
  { question: "Qual é o maior oceano do mundo?", options: ["Atlântico", "Índico", "Ártico", "Pacífico"], correct: 3, category: "Geografia" },
  { question: "Em qual continente fica o Egito?", options: ["África", "Europa", "Ásia", "Oceania"], correct: 0, category: "Geografia" },
  { question: "Qual país é conhecido como Terra do Sol Nascente?", options: ["China", "Japão", "Coreia do Sul", "Tailândia"], correct: 1, category: "Geografia" },
  { question: "Qual é o maior país do mundo em território?", options: ["Canadá", "China", "Estados Unidos", "Rússia"], correct: 3, category: "Geografia" },
  { question: "Qual cidade abriga a Torre Eiffel?", options: ["Roma", "Madri", "Paris", "Lisboa"], correct: 2, category: "Geografia" },

  { question: "Quantos planetas existem no Sistema Solar?", options: ["7", "8", "9", "10"], correct: 1, category: "Ciências" },
  { question: "Qual órgão bombeia o sangue no corpo humano?", options: ["Pulmão", "Coração", "Fígado", "Rim"], correct: 1, category: "Ciências" },
  { question: "Qual gás é essencial para a respiração humana?", options: ["Oxigênio", "Hélio", "Nitrogênio", "Metano"], correct: 0, category: "Ciências" },
  { question: "Qual é o estado físico da água em forma de gelo?", options: ["Líquido", "Gasoso", "Sólido", "Plasma"], correct: 2, category: "Ciências" },
  { question: "Qual estrela fica no centro do Sistema Solar?", options: ["Lua", "Sol", "Marte", "Vênus"], correct: 1, category: "Ciências" },
  { question: "Qual animal passa pela metamorfose de lagarta para borboleta?", options: ["Abelha", "Borboleta", "Joaninha", "Libélula"], correct: 1, category: "Ciências" },

  { question: "Quem escreveu Dom Quixote?", options: ["Miguel de Cervantes", "Machado de Assis", "William Shakespeare", "Fernando Pessoa"], correct: 0, category: "Cultura" },
  { question: "Qual instrumento tem teclas brancas e pretas?", options: ["Violino", "Piano", "Flauta", "Bateria"], correct: 1, category: "Cultura" },
  { question: "Qual desses é um gênero musical brasileiro?", options: ["Samba", "Ópera", "Country", "Reggae"], correct: 0, category: "Cultura" },
  { question: "Em qual arte se usa tinta sobre tela?", options: ["Dança", "Pintura", "Teatro", "Escultura"], correct: 1, category: "Cultura" },
  { question: "Qual personagem mora em um abacaxi no fundo do mar?", options: ["Garfield", "Bob Esponja", "Scooby-Doo", "Pikachu"], correct: 1, category: "Cultura" },
  { question: "Qual festa brasileira é famosa por desfiles de escolas de samba?", options: ["Carnaval", "Natal", "Páscoa", "Oktoberfest"], correct: 0, category: "Cultura" },

  { question: "Quanto é 9 x 8?", options: ["64", "72", "81", "96"], correct: 1, category: "Raciocínio" },
  { question: "Qual número completa a sequência 2, 4, 8, 16...?", options: ["18", "24", "32", "64"], correct: 2, category: "Raciocínio" },
  { question: "Qual é metade de 150?", options: ["65", "70", "75", "80"], correct: 2, category: "Raciocínio" },
  { question: "Quantos lados tem um hexágono?", options: ["5", "6", "7", "8"], correct: 1, category: "Raciocínio" },
  { question: "Se hoje é sexta, que dia será depois de amanhã?", options: ["Sábado", "Domingo", "Segunda", "Terça"], correct: 1, category: "Raciocínio" },
  { question: "Qual é o próximo número: 5, 10, 15, 20...?", options: ["21", "22", "25", "30"], correct: 2, category: "Raciocínio" },

  { question: "Qual esporte usa uma cesta como alvo?", options: ["Basquete", "Tênis", "Vôlei", "Golfe"], correct: 0, category: "Esportes" },
  { question: "Quantos jogadores entram em campo por time no futebol?", options: ["9", "10", "11", "12"], correct: 2, category: "Esportes" },
  { question: "Qual esporte usa raquete e peteca?", options: ["Tênis", "Badminton", "Beisebol", "Handebol"], correct: 1, category: "Esportes" },
  { question: "Em qual esporte existe o nado borboleta?", options: ["Natação", "Atletismo", "Ciclismo", "Judô"], correct: 0, category: "Esportes" },
  { question: "Qual cor de cartão indica expulsão no futebol?", options: ["Azul", "Verde", "Amarelo", "Vermelho"], correct: 3, category: "Esportes" },
  { question: "Qual competição reúne atletas de vários países a cada quatro anos?", options: ["Copa regional", "Olimpíadas", "Liga local", "Circuito estadual"], correct: 1, category: "Esportes" },

  { question: "Qual jogo popular usa blocos que caem?", options: ["Tetris", "Xadrez", "Dama", "Dominó"], correct: 0, category: "Jogos" },
  { question: "No xadrez, qual peça se move em L?", options: ["Bispo", "Torre", "Cavalo", "Rainha"], correct: 2, category: "Jogos" },
  { question: "No jogo da velha, quantas casas tem o tabuleiro?", options: ["6", "8", "9", "12"], correct: 2, category: "Jogos" },
  { question: "Em Campo Minado, o que a bandeira marca?", options: ["Uma dica", "Uma possível mina", "Uma vitória", "Uma casa segura"], correct: 1, category: "Jogos" },
  { question: "Em 2048, o objetivo é juntar blocos de mesmo valor para criar qual número?", options: ["512", "1024", "2048", "4096"], correct: 2, category: "Jogos" },
  { question: "Qual jogo clássico usa uma cobra que cresce ao comer?", options: ["Snake", "Pong", "Pac-Man", "Arkanoid"], correct: 0, category: "Jogos" },
];

export function shuffledQuestions(count = 10): QuizQuestion[] {
  const shuffled = [...quizQuestions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}
