import type { NumberAnswer, TextAnswer } from "./check-answer";

type Base = { id: string; category: string; question: string };
export type ChoiceQuestion = Base & { type: "choice"; options: string[]; correctIndex: number };
export type InputQuestion = Base & {
  type: "input";
  answer: TextAnswer | NumberAnswer;
  solution: string;
};
export type Question = ChoiceQuestion | InputQuestion;


const text = (...accepted: string[]): TextAnswer => ({ kind: "text", accepted });

export const questions: Question[] = [
  {
    id: "film-1",
    category: "Film",
    type: "choice",
    question:
      "In „Tatsächlich … Liebe“ spielt Billy Mack eine weihnachtliche Coverversion eines alten Hits. Wie heißt dieser Song?",
    options: [
      "Love Is All Around",
      "Christmas Is All Around",
      "Holiday Is All Around",
      "December Is All Around",
    ],
    correctIndex: 1,
  },
  {
    id: "film-2",
    category: "Film",
    type: "input",
    question:
      "Wie heißt der kauzige Geizhals aus Charles Dickens’ „Eine Weihnachtsgeschichte“, der von drei Geistern besucht wird?",
    answer: text("Ebenezer Scrooge", "Scrooge"),
    solution: "Ebenezer Scrooge",
  },
  {
    id: "film-3",
    category: "Film",
    type: "input",
    question: "Welcher Film aus dem Jahr 1988 spielt an Heiligabend im Nakatomi Plaza?",
    answer: text("Stirb langsam", "Die Hard"),
    solution: "Stirb langsam (Die Hard)",
  },
  {
    id: "film-4",
    category: "Film",
    type: "choice",
    question:
      "Welcher Film aus dem Jahr 1946 mit James Stewart als George Bailey gilt als einer der berühmtesten US-Weihnachtsklassiker?",
    options: [
      "Das Wunder von Manhattan",
      "Ist das Leben nicht schön? (It’s a Wonderful Life)",
      "Der kleine Lord",
      "Wir sind keine Engel",
    ],
    correctIndex: 1,
  },
  {
    id: "film-5",
    category: "Film",
    type: "input",
    question:
      "In welchem Weihnachtsklassiker von 1989 führt Clark Griswold eine Familie an, bei der von der Beleuchtung bis zum Truthahn fast alles schiefgeht?",
    answer: text("Schöne Bescherung"),
    solution: "Schöne Bescherung",
  },
  {
    id: "musik-1",
    category: "Musik",
    type: "choice",
    question:
      "Wie oft sagt Mariah Carey in ihrem Hit „All I Want for Christmas Is You“ das Wort „Christmas“?",
    options: ["8-mal", "11-mal", "14-mal", "22-mal"],
    correctIndex: 2,
  },
  {
    id: "musik-2",
    category: "Musik",
    type: "input",
    question: "Welches Duo veröffentlichte 1984 den Pop-Klassiker „Last Christmas“?",
    answer: text("Wham"),
    solution: "Wham!",
  },
  {
    id: "musik-3",
    category: "Musik",
    type: "choice",
    question:
      "Welcher Song wurde am 16. Dezember 1965 als allererstes Musikstück von Astronauten aus dem Weltall zur Erde gespielt?",
    options: ["White Christmas", "Silent Night", "Jingle Bells", "Rudolph, the Red-Nosed Reindeer"],
    correctIndex: 2,
  },
  {
    id: "musik-4",
    category: "Musik",
    type: "input",
    question: "Von wem stammt im Original der Weihnachtssong „Driving Home for Christmas“ (1988)?",
    answer: text("Chris Rea"),
    solution: "Chris Rea",
  },
  {
    id: "tradition-1",
    category: "Weihnachtstraditionen",
    type: "input",
    question:
      "Unter welcher immergrünen Pflanze küsst man sich in vielen englischsprachigen Ländern traditionell in der Weihnachtszeit?",
    answer: text("Mistel", "Mistelzweig", "Misteln", "Mistelzweigen"),
    solution: "Mistel (Mistelzweig)",
  },
  {
    id: "tradition-2",
    category: "Weihnachtstraditionen",
    type: "choice",
    question: "Wie stellt man eine traditionelle Feuerzangenbowle her?",
    options: [
      "Ein mit Rum getränkter Zuckerhut wird über heißem Rotwein/Gewürzwein angezündet und schmilzt hinein",
      "Maroni werden über einer offenen Spiritusflamme geröstet",
      "Glühwein wird mit brennendem Cognac im Glas serviert",
      "Lebkuchen wird vor dem Essen kurz über einer Kerze erwärmt",
    ],
    correctIndex: 0,
  },
  {
    id: "tradition-3",
    category: "Weihnachtstraditionen",
    type: "input",
    question:
      "Wie heißt das traditionelle skandinavische Heißgetränk zur Weihnachtszeit mit Mandeln und Rosinen?",
    answer: text("Glögg", "Glogg"),
    solution: "Glögg",
  },
  {
    id: "fakten-1",
    category: "Zahlen und Fakten",
    type: "choice",
    question:
      "Wie viel Geld wollen die Verbraucher in Deutschland im Schnitt für Weihnachtsgeschenke ausgeben?",
    options: ["Rund 145 Euro", "Rund 262 Euro", "Rund 480 Euro", "Rund 790 Euro"],
    correctIndex: 1,
  },
  {
    id: "fakten-2",
    category: "Zahlen und Fakten",
    type: "choice",
    question:
      "Wie viele natürliche Weihnachtsbäume werden pro Jahr in Deutschland schätzungsweise verkauft?",
    options: [
      "Rund 3 bis 5 Millionen",
      "Etwa 16 bis 25 Millionen",
      "Über 60 Millionen",
      "Weniger als 1 Million",
    ],
    correctIndex: 1,
  },
  {
    id: "fakten-3",
    category: "Zahlen und Fakten",
    type: "input",
    question:
      "Wie hoch liegt der geschätzte durchschnittliche Glühweinpreis in Deutschland im Winter 2026 laut einer Auswertung von Sparkasse/dpa?",
    answer: { kind: "number", value: 4.6 },
    solution: "Rund 4,60 Euro",
  },
];
