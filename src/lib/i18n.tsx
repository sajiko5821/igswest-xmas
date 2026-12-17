import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Locale = "de" | "en" | "es";

export const LOCALES: { code: Locale; label: string; name: string }[] = [
  { code: "de", label: "DE", name: "Deutsch" },
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
];

const STORAGE_KEY = "weihnachtsquiz:lang";

const translations = {
  de: {
    eyebrow: "Live gegeneinander",
    quizName: "Das große Weihnachtsquiz",
    homeSubtitle: "15 Fragen, ein Ziel: Wer holt sich die Weihnachtskrone der IGS West?",
    categories: ["Film", "Musik", "Weihnachtstraditionen", "Zahlen und Fakten"],
    newGameTitle: "Neues Spiel",
    newGameDesc: "Du leitest die Runde, steuerst die Fragen und lädst die anderen per Code ein.",
    createGame: "Spiel erstellen",
    joinTitle: "Mitspielen",
    joinDesc: "Gib den Code ein, den dir die Spielleitung genannt hat.",
    gameCodeLabel: "Spielcode",
    joinButton: "Beitreten",
    genericError: "Das hat gerade nicht geklappt. Bitte versuch es noch einmal.",
    notFoundTitle: "Spiel nicht gefunden",
    notFoundBody: (code: string) => (
      <>
        Zu dem Code <strong>{code}</strong> gibt es kein Spiel. Prüf den Code noch einmal.
      </>
    ),
    noConnectionTitle: "Keine Verbindung",
    noConnectionBody: "Das Spiel konnte nicht geladen werden.",
    loadingGame: "Spiel wird geladen …",
    alreadyStartedTitle: "Spiel läuft schon",
    alreadyStartedBody:
      "Diese Runde hat bereits begonnen – ein Einstieg ist nicht mehr möglich.",
    backHome: "Zur Startseite",
    gameLabel: (code: string) => `Spiel ${code}`,
    joinHeading: "Mach mit beim Weihnachtsquiz",
    waitingCount: (count: number) =>
      count === 1 ? "1 Person wartet schon in der Lobby." : `${count} Personen warten schon in der Lobby.`,
    yourName: "Dein Name",
    lobbyCodeLabel: "Spielcode",
    lobbyInvite:
      "Die anderen öffnen das Quiz auf ihrem Handy und geben diesen Code ein – oder du schickst ihnen den Link.",
    copyLink: "Link kopieren",
    linkCopied: "Link kopiert",
    joinedPlayers: (count: number) => `Mit dabei (${count})`,
    startQuiz: "Quiz starten",
    hostWillStart: "Gleich geht’s los – die Spielleitung startet das Quiz.",
    questionProgress: (current: number, total: number) => `Frage ${current} von ${total}`,
    progressLabel: "Fortschritt",
    correctAria: "richtig",
    wrongAria: "falsch",
    yourAnswerPlaceholder: "Deine Antwort",
    submitAnswer: "Antworten",
    resultCorrect: "Richtig!",
    resultWrong: "Leider falsch.",
    resultNoAnswer: "Keine Antwort abgegeben.",
    solutionLabel: "Lösung:",
    answerSubmitted: "Antwort ist drin – warte auf die anderen. ",
    answeredCount: (answered: number, total: number) =>
      `${answered} von ${total} haben geantwortet.`,
    reviewTitle: "Antworten der Runde (klicken zum Korrigieren)",
    noAnswerGiven: "Keine Antwort",
    markCorrect: "Richtig",
    markWrong: "Falsch",
    revealNow: "Jetzt auflösen",
    showFinal: "Endstand zeigen",
    nextQuestion: "Nächste Frage",
    hostWillAdvance: "Die Spielleitung startet gleich die nächste Frage.",
    finalTitle: "Endstand",
    finalScore: (score: number, total: number) => `${score} von ${total}`,
    finalDone: "Das war’s!",
    finalThanks: "Frohe Weihnachten – und danke fürs Mitspielen!",
    winnerSingle: "Platz 1 & Weihnachtskrone",
    winnerTie: "Geteilter 1. Platz & Weihnachtskrone",
    newGameButton: "Neues Spiel",
    leaderboardTitle: "Rangliste",
    youSuffix: " (du)",
    pointSingular: "Punkt",
    pointPlural: "Punkte",
    reactionsLabel: "Live-Reaktionen senden",
    reactionNames: {
      tree: "Weihnachtsbaum",
      reindeer: "Rentier",
      snowflake: "Schneeflocke",
      star: "Stern",
    },
  },
  en: {
    eyebrow: "Live Multiplayer",
    quizName: "The Big Christmas Quiz",
    homeSubtitle: "15 questions, one goal: who will claim the IGS West Christmas crown?",
    categories: ["Film", "Music", "Christmas Traditions", "Numbers & Facts"],
    newGameTitle: "New Game",
    newGameDesc: "You host the round, control the questions, and invite everyone with a code.",
    createGame: "Create Game",
    joinTitle: "Join Game",
    joinDesc: "Enter the code shared by the quiz host.",
    gameCodeLabel: "Game Code",
    joinButton: "Join",
    genericError: "Something went wrong. Please try again.",
    notFoundTitle: "Game not found",
    notFoundBody: (code: string) => (
      <>
        There is no game for code <strong>{code}</strong>. Please double-check the code.
      </>
    ),
    noConnectionTitle: "No connection",
    noConnectionBody: "The game could not be loaded.",
    loadingGame: "Loading game …",
    alreadyStartedTitle: "Game already started",
    alreadyStartedBody: "This round has already started – joining is no longer possible.",
    backHome: "Back to Home",
    gameLabel: (code: string) => `Game ${code}`,
    joinHeading: "Join the Christmas Quiz",
    waitingCount: (count: number) =>
      count === 1 ? "1 person is already waiting in the lobby." : `${count} people are already waiting in the lobby.`,
    yourName: "Your Name",
    lobbyCodeLabel: "Game Code",
    lobbyInvite:
      "Everyone else opens the quiz on their phone and enters this code – or you can send them the link.",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    joinedPlayers: (count: number) => `Players (${count})`,
    startQuiz: "Start Quiz",
    hostWillStart: "Starting soon – the host will launch the quiz.",
    questionProgress: (current: number, total: number) => `Question ${current} of ${total}`,
    progressLabel: "Progress",
    correctAria: "correct",
    wrongAria: "wrong",
    yourAnswerPlaceholder: "Your answer",
    submitAnswer: "Submit",
    resultCorrect: "Correct!",
    resultWrong: "Not quite.",
    resultNoAnswer: "No answer submitted.",
    solutionLabel: "Answer:",
    answerSubmitted: "Answer locked in – waiting for the others. ",
    answeredCount: (answered: number, total: number) =>
      `${answered} of ${total} have answered.`,
    reviewTitle: "Round answers (click to override)",
    noAnswerGiven: "No answer",
    markCorrect: "Correct",
    markWrong: "Wrong",
    revealNow: "Reveal Answer",
    showFinal: "Show Final Results",
    nextQuestion: "Next Question",
    hostWillAdvance: "The host will start the next question shortly.",
    finalTitle: "Final Standings",
    finalScore: (score: number, total: number) => `${score} of ${total}`,
    finalDone: "That’s a wrap!",
    finalThanks: "Merry Christmas – and thanks for playing!",
    winnerSingle: "1st Place & Christmas Crown",
    winnerTie: "Tied for 1st Place & Christmas Crown",
    newGameButton: "New Game",
    leaderboardTitle: "Leaderboard",
    youSuffix: " (you)",
    pointSingular: "pt",
    pointPlural: "pts",
    reactionsLabel: "Send live reactions",
    reactionNames: {
      tree: "Christmas tree",
      reindeer: "Reindeer",
      snowflake: "Snowflake",
      star: "Star",
    },
  },
  es: {
    eyebrow: "En vivo",
    quizName: "El Gran Quiz de Navidad",
    homeSubtitle: "15 preguntas, un objetivo: ¿quién se llevará la corona navideña de IGS West?",
    categories: ["Cine", "Música", "Tradiciones navideñas", "Cifras y datos"],
    newGameTitle: "Nueva partida",
    newGameDesc: "Moderas la ronda, controlas las preguntas e invitas a los demás con un código.",
    createGame: "Crear partida",
    joinTitle: "Unirse",
    joinDesc: "Introduce el código que te ha dado quien modera.",
    gameCodeLabel: "Código de sala",
    joinButton: "Unirse",
    genericError: "Algo ha fallado. Por favor, inténtalo de nuevo.",
    notFoundTitle: "Partida no encontrada",
    notFoundBody: (code: string) => (
      <>
        No hay ninguna partida con el código <strong>{code}</strong>. Comprueba el código.
      </>
    ),
    noConnectionTitle: "Sin conexión",
    noConnectionBody: "No se pudo cargar la partida.",
    loadingGame: "Cargando partida …",
    alreadyStartedTitle: "La partida ya empezó",
    alreadyStartedBody: "Esta ronda ya ha comenzado – ya no es posible unirse.",
    backHome: "Volver al inicio",
    gameLabel: (code: string) => `Partida ${code}`,
    joinHeading: "Únete al Quiz de Navidad",
    waitingCount: (count: number) =>
      count === 1
        ? "1 persona ya está esperando en la sala."
        : `${count} personas ya están esperando en la sala.`,
    yourName: "Tu nombre",
    lobbyCodeLabel: "Código de sala",
    lobbyInvite:
      "Los demás abren el quiz en su móvil e introducen este código – o les envías el enlace.",
    copyLink: "Copiar enlace",
    linkCopied: "Enlace copiado",
    joinedPlayers: (count: number) => `Participantes (${count})`,
    startQuiz: "Iniciar quiz",
    hostWillStart: "Empezamos enseguida – quien modera iniciará el quiz.",
    questionProgress: (current: number, total: number) => `Pregunta ${current} de ${total}`,
    progressLabel: "Progreso",
    correctAria: "correcta",
    wrongAria: "incorrecta",
    yourAnswerPlaceholder: "Tu respuesta",
    submitAnswer: "Responder",
    resultCorrect: "¡Correcto!",
    resultWrong: "Casi… incorrecta.",
    resultNoAnswer: "Sin respuesta.",
    solutionLabel: "Solución:",
    answerSubmitted: "Respuesta enviada – esperando al resto. ",
    answeredCount: (answered: number, total: number) =>
      `${answered} de ${total} han respondido.`,
    reviewTitle: "Respuestas de la ronda (clic para corregir)",
    noAnswerGiven: "Sin respuesta",
    markCorrect: "Correcta",
    markWrong: "Incorrecta",
    revealNow: "Mostrar respuesta",
    showFinal: "Ver resultado final",
    nextQuestion: "Siguiente pregunta",
    hostWillAdvance: "Quien modera pasará a la siguiente pregunta en breve.",
    finalTitle: "Clasificación final",
    finalScore: (score: number, total: number) => `${score} de ${total}`,
    finalDone: "¡Eso es todo!",
    finalThanks: "¡Feliz Navidad y gracias por jugar!",
    winnerSingle: "1.º puesto y corona navideña",
    winnerTie: "Empate en el 1.º puesto",
    newGameButton: "Nueva partida",
    leaderboardTitle: "Clasificación",
    youSuffix: " (tú)",
    pointSingular: "pto",
    pointPlural: "ptos",
    reactionsLabel: "Enviar reacciones en vivo",
    reactionNames: {
      tree: "Árbol de Navidad",
      reindeer: "Reno",
      snowflake: "Copo de nieve",
      star: "Estrella",
    },
  },
};

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (typeof translations)["de"];
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("de");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "de" || saved === "en" || saved === "es") {
        setLocaleState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t: translations[locale] }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return {
      locale: "de" as Locale,
      setLocale: () => {},
      t: translations.de,
    };
  }
  return ctx;
}

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  return (
    <div className="mx-auto flex w-full max-w-2xl justify-end px-4 pt-4">
      <nav
        aria-label="Language"
        className="inline-flex items-center gap-1 rounded-full border border-foreground/15 bg-background/60 p-1 text-sm font-bold"
      >
        {LOCALES.map((item) => {
          const active = locale === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLocale(item.code)}
              aria-pressed={active}
              title={item.name}
              className={
                active
                  ? "min-h-10 min-w-10 rounded-full bg-accent px-3.5 text-accent-foreground transition"
                  : "min-h-10 min-w-10 rounded-full px-3.5 text-foreground/80 transition hover:text-foreground active:scale-95"
              }
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
