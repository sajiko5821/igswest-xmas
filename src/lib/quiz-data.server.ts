import type { NumberAnswer, TextAnswer } from "./check-answer";
import type { Locale } from "./i18n";

type ChoiceLocaleContent = {
  category: string;
  question: string;
  options: string[];
};

type InputLocaleContent = {
  category: string;
  question: string;
  solution: string;
};

export type ChoiceQuestion = {
  id: string;
  type: "choice";
  correctIndex: number;
  locales: Record<Locale, ChoiceLocaleContent>;
};

export type InputQuestion = {
  id: string;
  type: "input";
  answer: TextAnswer | NumberAnswer;
  locales: Record<Locale, InputLocaleContent>;
};

export type Question = ChoiceQuestion | InputQuestion;

const text = (...accepted: string[]): TextAnswer => ({ kind: "text", accepted });

export const questions: Question[] = [
  {
    id: "film-1",
    type: "choice",
    correctIndex: 1,
    locales: {
      de: {
        category: "Film",
        question:
          "In „Tatsächlich … Liebe“ spielt Billy Mack eine weihnachtliche Coverversion eines alten Hits. Wie heißt dieser Song?",
        options: [
          "Love Is All Around",
          "Christmas Is All Around",
          "Holiday Is All Around",
          "December Is All Around",
        ],
      },
      en: {
        category: "Film",
        question:
          "In “Love Actually”, Billy Mack records a festive cover version of an old hit. What is the song called?",
        options: [
          "Love Is All Around",
          "Christmas Is All Around",
          "Holiday Is All Around",
          "December Is All Around",
        ],
      },
      es: {
        category: "Cine",
        question:
          "En “Love Actually”, Billy Mack graba una versión navideña de un viejo éxito. ¿Cómo se llama esa canción?",
        options: [
          "Love Is All Around",
          "Christmas Is All Around",
          "Holiday Is All Around",
          "December Is All Around",
        ],
      },
    },
  },
  {
    id: "film-2",
    type: "input",
    answer: text("Ebenezer Scrooge", "Scrooge"),
    locales: {
      de: {
        category: "Film",
        question:
          "Wie heißt der kauzige Geizhals aus Charles Dickens’ „Eine Weihnachtsgeschichte“, der von drei Geistern besucht wird?",
        solution: "Ebenezer Scrooge",
      },
      en: {
        category: "Film",
        question:
          "What is the name of the grumpy miser in Charles Dickens’ “A Christmas Carol” who is visited by three ghosts?",
        solution: "Ebenezer Scrooge",
      },
      es: {
        category: "Cine",
        question:
          "¿Cómo se llama el avaro gruñón de “Cuento de Navidad” de Charles Dickens al que visitan tres fantasmas?",
        solution: "Ebenezer Scrooge",
      },
    },
  },
  {
    id: "film-3",
    type: "input",
    answer: text("Stirb langsam", "Die Hard", "La jungla de cristal", "Duro de matar"),
    locales: {
      de: {
        category: "Film",
        question: "Welcher Film aus dem Jahr 1988 spielt an Heiligabend im Nakatomi Plaza?",
        solution: "Stirb langsam (Die Hard)",
      },
      en: {
        category: "Film",
        question: "Which 1988 movie takes place on Christmas Eve at Nakatomi Plaza?",
        solution: "Die Hard",
      },
      es: {
        category: "Cine",
        question: "¿Qué película de 1988 transcurre en Nochebuena en el Nakatomi Plaza?",
        solution: "La jungla de cristal (Die Hard)",
      },
    },
  },
  {
    id: "film-4",
    type: "choice",
    correctIndex: 1,
    locales: {
      de: {
        category: "Film",
        question:
          "Welcher Film aus dem Jahr 1946 mit James Stewart als George Bailey gilt als einer der berühmtesten US-Weihnachtsklassiker?",
        options: [
          "Das Wunder von Manhattan",
          "Ist das Leben nicht schön? (It’s a Wonderful Life)",
          "Der kleine Lord",
          "Wir sind keine Engel",
        ],
      },
      en: {
        category: "Film",
        question:
          "Which 1946 film starring James Stewart as George Bailey is considered one of the most famous American Christmas classics?",
        options: [
          "Miracle on 34th Street",
          "It’s a Wonderful Life",
          "Little Lord Fauntleroy",
          "We’re No Angels",
        ],
      },
      es: {
        category: "Cine",
        question:
          "¿Qué película de 1946 protagonizada por James Stewart como George Bailey es uno de los clásicos navideños más famosos de EE. UU.?",
        options: [
          "Milagro en la calle 34",
          "¡Qué bello es vivir! (It’s a Wonderful Life)",
          "El pequeño Lord",
          "No somos ángeles",
        ],
      },
    },
  },
  {
    id: "film-5",
    type: "input",
    answer: text(
      "Schöne Bescherung",
      "Christmas Vacation",
      "National Lampoon's Christmas Vacation",
      "Socorro ya es Navidad",
      "Vacaciones de Navidad",
    ),
    locales: {
      de: {
        category: "Film",
        question:
          "In welchem Weihnachtsklassiker von 1989 führt Clark Griswold eine Familie an, bei der von der Beleuchtung bis zum Truthahn fast alles schiefgeht?",
        solution: "Schöne Bescherung",
      },
      en: {
        category: "Film",
        question:
          "In which 1989 Christmas classic does Clark Griswold lead a family where everything from the lights to the turkey goes wrong?",
        solution: "National Lampoon’s Christmas Vacation",
      },
      es: {
        category: "Cine",
        question:
          "¿En qué clásico navideño de 1989 Clark Griswold lidera a una familia a la que le sale mal casi todo, desde las luces hasta el pavo?",
        solution: "¡Socorro! Ya es Navidad (Christmas Vacation)",
      },
    },
  },
  {
    id: "musik-1",
    type: "choice",
    correctIndex: 2,
    locales: {
      de: {
        category: "Musik",
        question:
          "Wie oft sagt Mariah Carey in ihrem Hit „All I Want for Christmas Is You“ das Wort „Christmas“?",
        options: ["8-mal", "11-mal", "14-mal", "22-mal"],
      },
      en: {
        category: "Music",
        question:
          "How many times does Mariah Carey say the word “Christmas” in her hit “All I Want for Christmas Is You”?",
        options: ["8 times", "11 times", "14 times", "22 times"],
      },
      es: {
        category: "Música",
        question:
          "¿Cuántas veces dice Mariah Carey la palabra “Christmas” en su éxito “All I Want for Christmas Is You”?",
        options: ["8 veces", "11 veces", "14 veces", "22 veces"],
      },
    },
  },
  {
    id: "musik-2",
    type: "input",
    answer: text("Wham"),
    locales: {
      de: {
        category: "Musik",
        question: "Welches Duo veröffentlichte 1984 den Pop-Klassiker „Last Christmas“?",
        solution: "Wham!",
      },
      en: {
        category: "Music",
        question: "Which duo released the 1984 pop classic “Last Christmas”?",
        solution: "Wham!",
      },
      es: {
        category: "Música",
        question: "¿Qué dúo lanzó en 1984 el clásico pop “Last Christmas”?",
        solution: "Wham!",
      },
    },
  },
  {
    id: "musik-3",
    type: "choice",
    correctIndex: 2,
    locales: {
      de: {
        category: "Musik",
        question:
          "Welcher Song wurde am 16. Dezember 1965 als allererstes Musikstück von Astronauten aus dem Weltall zur Erde gespielt?",
        options: ["White Christmas", "Silent Night", "Jingle Bells", "Rudolph, the Red-Nosed Reindeer"],
      },
      en: {
        category: "Music",
        question:
          "Which song was the very first piece of music played by astronauts from space back to Earth on December 16, 1965?",
        options: ["White Christmas", "Silent Night", "Jingle Bells", "Rudolph, the Red-Nosed Reindeer"],
      },
      es: {
        category: "Música",
        question:
          "¿Qué canción fue la primera pieza musical interpretada por astronautas desde el espacio hacia la Tierra el 16 de diciembre de 1965?",
        options: ["White Christmas", "Silent Night", "Jingle Bells", "Rudolph, the Red-Nosed Reindeer"],
      },
    },
  },
  {
    id: "musik-4",
    type: "input",
    answer: text("Chris Rea"),
    locales: {
      de: {
        category: "Musik",
        question: "Von wem stammt im Original der Weihnachtssong „Driving Home for Christmas“ (1988)?",
        solution: "Chris Rea",
      },
      en: {
        category: "Music",
        question: "Who originally sang the Christmas song “Driving Home for Christmas” (1988)?",
        solution: "Chris Rea",
      },
      es: {
        category: "Música",
        question: "¿Quién canta originalmente la canción navideña “Driving Home for Christmas” (1988)?",
        solution: "Chris Rea",
      },
    },
  },
  {
    id: "tradition-1",
    type: "input",
    answer: text("Mistel", "Mistelzweig", "Misteln", "Mistelzweigen", "Mistletoe", "Muérdago", "Muerdago"),
    locales: {
      de: {
        category: "Weihnachtstraditionen",
        question:
          "Unter welcher immergrünen Pflanze küsst man sich in vielen englischsprachigen Ländern traditionell in der Weihnachtszeit?",
        solution: "Mistel (Mistelzweig)",
      },
      en: {
        category: "Christmas Traditions",
        question:
          "Under which evergreen plant do people traditionally kiss during the Christmas season in many English-speaking countries?",
        solution: "Mistletoe",
      },
      es: {
        category: "Tradiciones navideñas",
        question:
          "¿Bajo qué planta de hoja perenne es tradición besarse en Navidad en muchos países angloparlantes?",
        solution: "Muérdago",
      },
    },
  },
  {
    id: "tradition-2",
    type: "choice",
    correctIndex: 0,
    locales: {
      de: {
        category: "Weihnachtstraditionen",
        question: "Wie stellt man eine traditionelle Feuerzangenbowle her?",
        options: [
          "Ein mit Rum getränkter Zuckerhut wird über heißem Rotwein/Gewürzwein angezündet und schmilzt hinein",
          "Maroni werden über einer offenen Spiritusflamme geröstet",
          "Glühwein wird mit brennendem Cognac im Glas serviert",
          "Lebkuchen wird vor dem Essen kurz über einer Kerze erwärmt",
        ],
      },
      en: {
        category: "Christmas Traditions",
        question: "How is a traditional German Feuerzangenbowle prepared?",
        options: [
          "A rum-soaked sugarloaf is set alight over hot mulled red wine so it melts into the bowl",
          "Chestnuts are roasted over an open spirit flame",
          "Mulled wine is served with flaming cognac in the glass",
          "Gingerbread is briefly warmed over a candle before eating",
        ],
      },
      es: {
        category: "Tradiciones navideñas",
        question: "¿Cómo se prepara la tradicional Feuerzangenbowle alemana?",
        options: [
          "Un cono de azúcar empapado en ron se prende fuego sobre vino tinto caliente con especias para que se derrita dentro",
          "Se asan castañas sobre una llama abierta de alcohol",
          "Se sirve vino caliente con coñac flameado en el vaso",
          "Se calienta pan de jengibre brevemente sobre una vela antes de comerlo",
        ],
      },
    },
  },
  {
    id: "tradition-3",
    type: "input",
    answer: text("Glögg", "Glogg", "Gløgg", "Glog"),
    locales: {
      de: {
        category: "Weihnachtstraditionen",
        question:
          "Wie heißt das traditionelle skandinavische Heißgetränk zur Weihnachtszeit mit Mandeln und Rosinen?",
        solution: "Glögg",
      },
      en: {
        category: "Christmas Traditions",
        question:
          "What is the name of the traditional Scandinavian hot Christmas drink served with almonds and raisins?",
        solution: "Glögg",
      },
      es: {
        category: "Tradiciones navideñas",
        question:
          "¿Cómo se llama la bebida caliente tradicional escandinava de Navidad con almendras y pasas?",
        solution: "Glögg",
      },
    },
  },
  {
    id: "fakten-1",
    type: "choice",
    correctIndex: 1,
    locales: {
      de: {
        category: "Zahlen und Fakten",
        question:
          "Wie viel Geld wollen die Verbraucher in Deutschland im Schnitt für Weihnachtsgeschenke ausgeben?",
        options: ["Rund 145 Euro", "Rund 262 Euro", "Rund 480 Euro", "Rund 790 Euro"],
      },
      en: {
        category: "Numbers & Facts",
        question:
          "How much money do consumers in Germany plan to spend on average for Christmas gifts?",
        options: ["Around €145", "Around €262", "Around €480", "Around €790"],
      },
      es: {
        category: "Cifras y datos",
        question:
          "¿Cuánto dinero planean gastar de media los consumidores en Alemania en regalos de Navidad?",
        options: ["Unos 145 €", "Unos 262 €", "Unos 480 €", "Unos 790 €"],
      },
    },
  },
  {
    id: "fakten-2",
    type: "choice",
    correctIndex: 1,
    locales: {
      de: {
        category: "Zahlen und Fakten",
        question:
          "Wie viele natürliche Weihnachtsbäume werden pro Jahr in Deutschland schätzungsweise verkauft?",
        options: [
          "Rund 3 bis 5 Millionen",
          "Etwa 16 bis 25 Millionen",
          "Über 60 Millionen",
          "Weniger als 1 Million",
        ],
      },
      en: {
        category: "Numbers & Facts",
        question:
          "Approximately how many real Christmas trees are sold per year in Germany?",
        options: [
          "Around 3 to 5 million",
          "About 16 to 25 million",
          "Over 60 million",
          "Less than 1 million",
        ],
      },
      es: {
        category: "Cifras y datos",
        question:
          "¿Cuántos árboles de Navidad naturales se venden aproximadamente al año en Alemania?",
        options: [
          "Entre 3 y 5 millones",
          "Entre 16 y 25 millones",
          "Más de 60 millones",
          "Menos de 1 millón",
        ],
      },
    },
  },
  {
    id: "fakten-3",
    type: "input",
    answer: { kind: "number", value: 4.6 },
    locales: {
      de: {
        category: "Zahlen und Fakten",
        question:
          "Wie hoch liegt der geschätzte durchschnittliche Glühweinpreis in Deutschland im Winter 2026 laut einer Auswertung von Sparkasse/dpa?",
        solution: "Rund 4,60 Euro",
      },
      en: {
        category: "Numbers & Facts",
        question:
          "What is the estimated average price of a mug of mulled wine (Glühwein) in Germany in winter 2026 according to Sparkasse/dpa?",
        solution: "Around €4.60",
      },
      es: {
        category: "Cifras y datos",
        question:
          "¿Cuál es el precio medio estimado del vino caliente (Glühwein) en Alemania en invierno de 2026 según Sparkasse/dpa?",
        solution: "Unos 4,60 €",
      },
    },
  },
];
