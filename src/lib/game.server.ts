import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { checkAnswer } from "./check-answer";
import type { Locale } from "./i18n";
import { questions } from "./quiz-data.server";
import { scoreOf } from "./scoring";

export type Session = { gameId: string; code: string; playerId: string; token: string };
export type Credentials = { gameId: string; playerId: string; token: string };
export type ActionResult = { ok: true } | { ok: false; error: string };
export type SessionResult = { ok: true; session: Session } | { ok: false; error: string };

export type GameState = {
  gameId: string;
  code: string;
  status: "lobby" | "playing" | "finished";
  currentIndex: number;
  total: number;
  revealed: boolean;
  me: { id: string; name: string; isHost: boolean } | null;
  players: {
    id: string;
    name: string;
    score: number;
    answered: boolean;
    answer?: { given: string; correct: boolean } | null;
  }[];
  question: {
    category: string;
    text: string;
    type: "choice" | "input";
    options: string[];
  } | null;
  myAnswer: { given: string; correct: boolean | null } | null;
  solution: { text: string; correctIndex: number | null } | null;
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ";

function newCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return [...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

function fail(context: string, error: unknown): never {
  console.error(`[game] ${context}`, error);
  throw new Error("Das hat gerade nicht geklappt. Bitte versuch es noch einmal.");
}

async function addPlayer(gameId: string, code: string, name: string): Promise<SessionResult> {
  const { data, error } = await supabaseAdmin
    .from("players")
    .insert({ game_id: gameId, name })
    .select("id, token")
    .single();
  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "Dieser Name ist in diesem Spiel schon vergeben." };
    }
    fail("add player", error);
  }
  return { ok: true, session: { gameId, code, playerId: data.id, token: data.token } };
}

const HOST_PLAYER_NAME = "__HOST__";

type LocalPlayer = { id: string; name: string; token: string };
type LocalAnswer = { playerId: string; questionIndex: number; given: string; correct: boolean };
type LocalGame = {
  id: string;
  code: string;
  status: "lobby" | "playing" | "finished";
  current_index: number;
  revealed: boolean;
  host_player_id: string;
  players: LocalPlayer[];
  answers: LocalAnswer[];
};

const globalStore = globalThis as typeof globalThis & {
  __localQuizGames?: Map<string, LocalGame>;
};

function localGames(): Map<string, LocalGame> {
  if (!globalStore.__localQuizGames) {
    globalStore.__localQuizGames = new Map();
  }
  return globalStore.__localQuizGames;
}

function isLocalDemoMode(): boolean {
  return !process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"];
}

function findLocalGameById(gameId: string): LocalGame | undefined {
  for (const g of localGames().values()) {
    if (g.id === gameId) return g;
  }
  return undefined;
}

function buildGameState(
  game: {
    id: string;
    code: string;
    status: string;
    current_index: number;
    revealed: boolean;
    host_player_id: string | null;
  },
  players: { id: string; name: string; token: string }[],
  answers: { playerId: string; questionIndex: number; given: string; correct: boolean }[],
  who: { playerId: string; token: string } | null,
  locale: Locale,
): GameState {
  const status = game.status as GameState["status"];
  const finished = status === "finished";
  const revealed = game.revealed || finished;
  const index = game.current_index;
  const mePlayer = who ? players.find((p) => p.id === who.playerId && p.token === who.token) : null;
  const activePlayers = players.filter((p) => p.id !== game.host_player_id);
  const question = status === "playing" ? questions[index] : undefined;
  const mine = mePlayer
    ? answers.find((a) => a.playerId === mePlayer.id && a.questionIndex === index)
    : undefined;
  const isHost = mePlayer?.id === game.host_player_id;
  const localized = question?.locales[locale] ?? question?.locales.de;

  return {
    gameId: game.id,
    code: game.code,
    status,
    currentIndex: index,
    total: questions.length,
    revealed,
    me: mePlayer ? { id: mePlayer.id, name: mePlayer.name, isHost } : null,
    players: activePlayers.map((p) => {
      const currentAnswer =
        isHost && revealed
          ? answers.find((a) => a.playerId === p.id && a.questionIndex === index)
          : undefined;
      return {
        id: p.id,
        name: p.name,
        score: scoreOf(p.id, answers, index, revealed),
        answered: answers.some((a) => a.playerId === p.id && a.questionIndex === index),
        ...(isHost && revealed
          ? {
              answer: currentAnswer
                ? { given: currentAnswer.given, correct: currentAnswer.correct }
                : null,
            }
          : {}),
      };
    }),
    // Only players in the game see questions; solutions only once revealed.
    question:
      question && localized && mePlayer
        ? {
            category: localized.category,
            text: localized.question,
            type: question.type,
            options: question.type === "choice" ? question.locales[locale].options : [],
          }
        : null,
    myAnswer:
      mine && question ? { given: mine.given, correct: revealed ? mine.correct : null } : null,
    solution:
      question && mePlayer && revealed
        ? question.type === "choice"
          ? {
              text: question.locales[locale].options[question.correctIndex] ?? "",
              correctIndex: question.correctIndex,
            }
          : { text: question.locales[locale].solution, correctIndex: null }
        : null,
  };
}

export async function createGame(): Promise<SessionResult> {
  if (isLocalDemoMode()) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = newCode();
      if (localGames().has(code)) continue;
      const gameId = crypto.randomUUID();
      const playerId = crypto.randomUUID();
      const token = crypto.randomUUID();
      localGames().set(code, {
        id: gameId,
        code,
        status: "lobby",
        current_index: 0,
        revealed: false,
        host_player_id: playerId,
        players: [{ id: playerId, name: HOST_PLAYER_NAME, token }],
        answers: [],
      });
      return { ok: true, session: { gameId, code, playerId, token } };
    }
    return fail("create game", "no free code");
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    const { data: game, error } = await supabaseAdmin
      .from("games")
      .insert({ code })
      .select("id")
      .single();
    if (error) {
      if (error.code === "23505") continue;
      fail("create game", error);
    }
    const result = await addPlayer(game.id, code, HOST_PLAYER_NAME);
    if (!result.ok) return result;
    const { error: hostError } = await supabaseAdmin
      .from("games")
      .update({ host_player_id: result.session.playerId })
      .eq("id", game.id);
    if (hostError) fail("set host", hostError);
    return result;
  }
  return fail("create game", "no free code");
}

export async function joinGame(code: string, name: string): Promise<SessionResult> {
  if (isLocalDemoMode()) {
    const game = localGames().get(code);
    if (!game) return { ok: false, error: "Zu diesem Code gibt es kein Spiel." };
    if (game.status !== "lobby") {
      return { ok: false, error: "Dieses Spiel hat schon begonnen." };
    }
    if (game.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      return { ok: false, error: "Dieser Name ist in diesem Spiel schon vergeben." };
    }
    const playerId = crypto.randomUUID();
    const token = crypto.randomUUID();
    game.players.push({ id: playerId, name, token });
    return { ok: true, session: { gameId: game.id, code, playerId, token } };
  }
  const { data: game, error } = await supabaseAdmin
    .from("games")
    .select("id, status")
    .eq("code", code)
    .maybeSingle();
  if (error) fail("join game", error);
  if (!game) return { ok: false, error: "Zu diesem Code gibt es kein Spiel." };
  if (game.status !== "lobby") {
    return { ok: false, error: "Dieses Spiel hat schon begonnen." };
  }
  return addPlayer(game.id, code, name);
}

export async function getState(
  code: string,
  who: { playerId: string; token: string } | null,
  locale: Locale = "de",
): Promise<GameState | null> {
  if (isLocalDemoMode()) {
    const game = localGames().get(code);
    if (!game) return null;
    return buildGameState(game, game.players, game.answers, who, locale);
  }
  const { data: game, error } = await supabaseAdmin
    .from("games")
    .select("id, code, status, current_index, revealed, host_player_id")
    .eq("code", code)
    .maybeSingle();
  if (error) fail("load game", error);
  if (!game) return null;

  const [playersResult, answersResult] = await Promise.all([
    supabaseAdmin
      .from("players")
      .select("id, name, token")
      .eq("game_id", game.id)
      .order("created_at")
      .order("id"),
    supabaseAdmin
      .from("answers")
      .select("player_id, question_index, given, correct")
      .eq("game_id", game.id)
      .limit(5000),
  ]);
  if (playersResult.error) fail("load players", playersResult.error);
  if (answersResult.error) fail("load answers", answersResult.error);
  const players = playersResult.data;
  const answers = answersResult.data.map((a) => ({
    playerId: a.player_id,
    questionIndex: a.question_index,
    given: a.given,
    correct: a.correct,
  }));

  return buildGameState(game, players, answers, who, locale);
}

async function authorize(creds: Credentials) {
  const [gameResult, playerResult] = await Promise.all([
    supabaseAdmin
      .from("games")
      .select("id, status, current_index, revealed, host_player_id")
      .eq("id", creds.gameId)
      .maybeSingle(),
    supabaseAdmin
      .from("players")
      .select("id")
      .eq("id", creds.playerId)
      .eq("game_id", creds.gameId)
      .eq("token", creds.token)
      .maybeSingle(),
  ]);
  if (gameResult.error) fail("authorize game", gameResult.error);
  if (playerResult.error) fail("authorize player", playerResult.error);
  if (!gameResult.data || !playerResult.data) return null;
  return {
    game: gameResult.data,
    isHost: gameResult.data.host_player_id === playerResult.data.id,
  };
}

const NOT_IN_GAME: ActionResult = { ok: false, error: "Du bist nicht in diesem Spiel." };
const HOST_ONLY: ActionResult = { ok: false, error: "Das kann nur die Spielleitung." };

export async function startGame(creds: Credentials): Promise<ActionResult> {
  if (isLocalDemoMode()) {
    const game = findLocalGameById(creds.gameId);
    const player = game?.players.find((p) => p.id === creds.playerId && p.token === creds.token);
    if (!game || !player) return NOT_IN_GAME;
    if (game.host_player_id !== player.id) return HOST_ONLY;
    if (game.status === "lobby") {
      game.status = "playing";
      game.current_index = 0;
      game.revealed = false;
    }
    return { ok: true };
  }
  const auth = await authorize(creds);
  if (!auth) return NOT_IN_GAME;
  if (!auth.isHost) return HOST_ONLY;
  const { error } = await supabaseAdmin
    .from("games")
    .update({ status: "playing", current_index: 0, revealed: false })
    .eq("id", creds.gameId)
    .eq("status", "lobby");
  if (error) fail("start game", error);
  return { ok: true };
}

export async function submitAnswer(creds: Credentials, given: string): Promise<ActionResult> {
  if (isLocalDemoMode()) {
    const game = findLocalGameById(creds.gameId);
    const player = game?.players.find((p) => p.id === creds.playerId && p.token === creds.token);
    if (!game || !player) return NOT_IN_GAME;
    if (game.host_player_id === player.id) {
      return { ok: false, error: "Die Spielleitung spielt nicht mit." };
    }
    const question = questions[game.current_index];
    if (game.status !== "playing" || game.revealed || !question) {
      return { ok: false, error: "Diese Frage ist schon abgeschlossen." };
    }
    if (
      game.answers.some(
        (a) => a.playerId === creds.playerId && a.questionIndex === game.current_index,
      )
    ) {
      return { ok: false, error: "Du hast schon geantwortet." };
    }
    const correct =
      question.type === "choice"
        ? (["de", "en", "es"] as const).some(
            (loc) => question.locales[loc].options.indexOf(given) === question.correctIndex,
          )
        : checkAnswer(given, question.answer);
    game.answers.push({
      playerId: creds.playerId,
      questionIndex: game.current_index,
      given,
      correct,
    });
    const activeCount = game.players.filter((p) => p.id !== game.host_player_id).length;
    const answeredCount = game.answers.filter((a) => a.questionIndex === game.current_index).length;
    if (activeCount > 0 && answeredCount >= activeCount) {
      game.revealed = true;
    }
    return { ok: true };
  }
  const auth = await authorize(creds);
  if (!auth) return NOT_IN_GAME;
  if (auth.isHost) return { ok: false, error: "Die Spielleitung spielt nicht mit." };
  const { game } = auth;
  const question = questions[game.current_index];
  if (game.status !== "playing" || game.revealed || !question) {
    return { ok: false, error: "Diese Frage ist schon abgeschlossen." };
  }
  const correct =
    question.type === "choice"
      ? (["de", "en", "es"] as const).some(
          (loc) => question.locales[loc].options.indexOf(given) === question.correctIndex,
        )
      : checkAnswer(given, question.answer);
  const { error } = await supabaseAdmin.from("answers").insert({
    game_id: game.id,
    player_id: creds.playerId,
    question_index: game.current_index,
    given,
    correct,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, error: "Du hast schon geantwortet." };
    fail("submit answer", error);
  }

  // Show the solution as soon as everybody (excluding the host) has answered.
  const playerCountQuery = supabaseAdmin
    .from("players")
    .select("id", { count: "exact", head: true })
    .eq("game_id", game.id);
  const [playerCount, answerCount] = await Promise.all([
    game.host_player_id ? playerCountQuery.neq("id", game.host_player_id) : playerCountQuery,
    supabaseAdmin
      .from("answers")
      .select("id", { count: "exact", head: true })
      .eq("game_id", game.id)
      .eq("question_index", game.current_index),
  ]);
  if (
    playerCount.count !== null &&
    playerCount.count > 0 &&
    answerCount.count !== null &&
    answerCount.count >= playerCount.count
  ) {
    const { error: revealError } = await supabaseAdmin
      .from("games")
      .update({ revealed: true })
      .eq("id", game.id)
      .eq("current_index", game.current_index);
    if (revealError) fail("auto reveal", revealError);
  }
  return { ok: true };
}

export async function revealAnswer(creds: Credentials): Promise<ActionResult> {
  if (isLocalDemoMode()) {
    const game = findLocalGameById(creds.gameId);
    const player = game?.players.find((p) => p.id === creds.playerId && p.token === creds.token);
    if (!game || !player) return NOT_IN_GAME;
    if (game.host_player_id !== player.id) return HOST_ONLY;
    if (game.status === "playing") game.revealed = true;
    return { ok: true };
  }
  const auth = await authorize(creds);
  if (!auth) return NOT_IN_GAME;
  if (!auth.isHost) return HOST_ONLY;
  const { error } = await supabaseAdmin
    .from("games")
    .update({ revealed: true })
    .eq("id", creds.gameId)
    .eq("status", "playing")
    .eq("current_index", auth.game.current_index);
  if (error) fail("reveal", error);
  return { ok: true };
}

export async function nextQuestion(creds: Credentials): Promise<ActionResult> {
  if (isLocalDemoMode()) {
    const game = findLocalGameById(creds.gameId);
    const player = game?.players.find((p) => p.id === creds.playerId && p.token === creds.token);
    if (!game || !player) return NOT_IN_GAME;
    if (game.host_player_id !== player.id) return HOST_ONLY;
    if (game.status !== "playing" || !game.revealed) return { ok: true };
    if (game.current_index + 1 >= questions.length) {
      game.status = "finished";
    } else {
      game.current_index += 1;
      game.revealed = false;
    }
    return { ok: true };
  }
  const auth = await authorize(creds);
  if (!auth) return NOT_IN_GAME;
  if (!auth.isHost) return HOST_ONLY;
  const { game } = auth;
  if (game.status !== "playing" || !game.revealed) return { ok: true };
  const isLast = game.current_index + 1 >= questions.length;
  const { error } = await supabaseAdmin
    .from("games")
    .update(
      isLast
        ? { status: "finished" }
        : { current_index: game.current_index + 1, revealed: false },
    )
    .eq("id", game.id)
    .eq("current_index", game.current_index);
  if (error) fail("next question", error);
  return { ok: true };
}

export async function setAnswerCorrect(
  creds: Credentials,
  targetPlayerId: string,
  correct: boolean,
): Promise<ActionResult> {
  if (isLocalDemoMode()) {
    const game = findLocalGameById(creds.gameId);
    const player = game?.players.find((p) => p.id === creds.playerId && p.token === creds.token);
    if (!game || !player) return NOT_IN_GAME;
    if (game.host_player_id !== player.id) return HOST_ONLY;
    if (game.status !== "playing" || !game.revealed) {
      return { ok: false, error: "Antworten können erst nach dem Auflösen bewertet werden." };
    }
    const answer = game.answers.find(
      (a) => a.playerId === targetPlayerId && a.questionIndex === game.current_index,
    );
    if (answer) answer.correct = correct;
    return { ok: true };
  }
  const auth = await authorize(creds);
  if (!auth) return NOT_IN_GAME;
  if (!auth.isHost) return HOST_ONLY;
  const { game } = auth;
  if (game.status !== "playing" || !game.revealed) {
    return { ok: false, error: "Antworten können erst nach dem Auflösen bewertet werden." };
  }
  const { error } = await supabaseAdmin
    .from("answers")
    .update({ correct })
    .eq("game_id", game.id)
    .eq("player_id", targetPlayerId)
    .eq("question_index", game.current_index);
  if (error) fail("set answer correct", error);
  return { ok: true };
}

export async function finishGameDemo(creds: Credentials): Promise<ActionResult> {
  if (!isLocalDemoMode()) {
    return { ok: false, error: "Nur im lokalen Testmodus verfügbar." };
  }
  const game = findLocalGameById(creds.gameId);
  const player = game?.players.find((p) => p.id === creds.playerId && p.token === creds.token);
  if (!game || !player) return NOT_IN_GAME;
  if (game.host_player_id !== player.id) return HOST_ONLY;

  const hasPlayers = game.players.some((p) => p.id !== game.host_player_id);
  if (!hasPlayers) {
    const demoPlayers: [string, number][] = [
      ["Frau Müller", 13],
      ["Herr Schmidt", 11],
      ["Team 8b", 11],
      ["Frau Weber", 8],
    ];
    for (const [name, score] of demoPlayers) {
      const pid = crypto.randomUUID();
      game.players.push({ id: pid, name, token: crypto.randomUUID() });
      for (let q = 0; q < score; q++) {
        game.answers.push({ playerId: pid, questionIndex: q, given: "Demo", correct: true });
      }
    }
  }
  game.current_index = questions.length - 1;
  game.status = "finished";
  game.revealed = true;
  return { ok: true };
}
