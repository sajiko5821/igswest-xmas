import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Check, Crown, Trophy, X } from "lucide-react";

import { Leaderboard } from "@/components/leaderboard";
import { fieldClass, primaryButton } from "@/components/quiz-styles";
import { supabase } from "@/integrations/supabase/client";
import {
  finishGameDemo,
  getGameState,
  joinGame,
  nextQuestion,
  revealAnswer,
  setAnswerCorrect,
  startGame,
  submitAnswer,
} from "@/lib/game.functions";
import type { GameState } from "@/lib/game.server";
import { loadSession, saveSession, type StoredSession } from "@/lib/game-session";
import { useLocale } from "@/lib/i18n";
import { QUIZ_NAME } from "@/lib/quiz-meta";
import { rank } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/spiel/$code")({
  head: ({ params }) => ({
    meta: [
      { title: `Spiel ${params.code.toUpperCase()} – ${QUIZ_NAME}` },
      { name: "description", content: "Tritt dem Live-Weihnachtsquiz bei und spiel mit." },
      { property: "og:title", content: `Mach mit beim Weihnachtsquiz` },
      { property: "og:description", content: "Tritt dem Live-Weihnachtsquiz bei und spiel mit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GamePage,
});

type Creds = { gameId: string; playerId: string; token: string };

const REACTIONS = [
  { emoji: "🎄", key: "tree" },
  { emoji: "🦌", key: "reindeer" },
  { emoji: "❄️", key: "snowflake" },
  { emoji: "⭐", key: "star" },
] as const;

type FloatingReaction = {
  id: number;
  emoji: string;
  rightOffset: number;
  drift: number;
};

function GamePage() {
  const code = Route.useParams().code.toUpperCase();
  const queryClient = useQueryClient();
  const fetchState = useServerFn(getGameState);
  const { locale, t } = useLocale();
  // undefined until this device's saved seat has been read
  const [session, setSession] = useState<StoredSession | null | undefined>(undefined);
  const validCode = /^[A-Z]{4}$/.test(code);

  useEffect(() => {
    setSession(loadSession(code));
  }, [code]);

  const queryKey = ["game", code, session?.playerId ?? null, locale];
  const query = useQuery({
    queryKey,
    queryFn: () =>
      fetchState({
        data: {
          code,
          who: session ? { playerId: session.playerId, token: session.token } : null,
          locale,
        },
      }),
    enabled: session !== undefined && validCode,
    // Fallback in case a live signal is missed.
    refetchInterval: 5000,
  });
  const gameId = query.data?.gameId;
  const channelRef = useRef<RealtimeChannel | null>(null);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const nextReactionId = useRef(0);

  const spawnReaction = useCallback((emoji: string) => {
    const id = ++nextReactionId.current;
    const rightOffset = 12 + Math.floor(Math.random() * 140);
    const drift = Math.floor(Math.random() * 48) - 24;
    setFloatingReactions((prev) => [...prev.slice(-23), { id, emoji, rightOffset, drift }]);
    window.setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
    }, 2300);
  }, []);

  const sendReaction = useCallback(
    (emoji: string) => {
      spawnReaction(emoji);
      void channelRef.current?.send({
        type: "broadcast",
        event: "reaction",
        payload: { emoji },
      });
    },
    [spawnReaction],
  );

  useEffect(() => {
    if (!gameId) return;
    let subscribedBefore = false;
    const refresh = () => void queryClient.invalidateQueries({ queryKey: ["game", code] });
    const channel = supabase
      .channel(`game:${gameId}`)
      .on("broadcast", { event: "changed" }, refresh)
      .on("broadcast", { event: "reaction" }, ({ payload }) => {
        const emoji = typeof payload?.emoji === "string" ? payload.emoji : null;
        if (emoji && REACTIONS.some((r) => r.emoji === emoji)) {
          spawnReaction(emoji);
        }
      })
      .subscribe((status) => {
        if (status !== "SUBSCRIBED") return;
        if (subscribedBefore) refresh();
        subscribedBefore = true;
      });
    channelRef.current = channel;
    return () => {
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [gameId, code, queryClient, spawnReaction]);

  let body;
  if (!validCode || query.data === null) {
    body = <Notice title={t.notFoundTitle}>{t.notFoundBody(code)}</Notice>;
  } else if (query.isError && !query.data) {
    body = <Notice title={t.noConnectionTitle}>{t.noConnectionBody}</Notice>;
  } else if (!query.data) {
    body = <p className="text-center text-foreground/70">{t.loadingGame}</p>;
  } else if (!query.data.me) {
    body =
      query.data.status === "lobby" ? (
        <JoinForm code={code} playerCount={query.data.players.length} onJoined={setSession} />
      ) : (
        <Notice title={t.alreadyStartedTitle}>{t.alreadyStartedBody}</Notice>
      );
  } else {
    const state = query.data;
    const creds: Creds = {
      gameId: state.gameId,
      playerId: session?.playerId ?? "",
      token: session?.token ?? "",
    };
    body =
      state.status === "lobby" ? (
        <Lobby state={state} creds={creds} onSendReaction={sendReaction} />
      ) : state.status === "playing" ? (
        <Playing
          key={state.currentIndex}
          state={state}
          creds={creds}
          onSendReaction={sendReaction}
        />
      ) : (
        <Finished state={state} />
      );
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-2xl flex-col justify-center px-4 py-8">
      {body}
      {query.data?.me && <FloatingReactionsLayer reactions={floatingReactions} />}
    </main>
  );
}

function FloatingReactionsLayer({ reactions }: { reactions: FloatingReaction[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {reactions.map((item) => (
        <span
          key={item.id}
          style={
            {
              right: `${item.rightOffset}px`,
              bottom: "96px",
              "--drift": `${item.drift}px`,
              animation: "reaction-float 2.2s ease-out forwards",
            } as CSSProperties
          }
          className="fixed text-xl select-none sm:text-2xl"
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}

function ReactionBar({ onSend }: { onSend: (emoji: string) => void }) {
  const { t } = useLocale();
  return (
    <div
      aria-label={t.reactionsLabel}
      className="ml-auto flex items-center gap-0.5 rounded-full border border-border/70 bg-secondary/70 px-1.5 py-1"
    >
      {REACTIONS.map((r) => {
        const label = t.reactionNames[r.key];
        return (
          <button
            key={r.emoji}
            type="button"
            onClick={() => onSend(r.emoji)}
            aria-label={label}
            title={label}
            className="flex size-8 items-center justify-center rounded-full text-base transition hover:scale-110 hover:bg-card active:scale-95 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            {r.emoji}
          </button>
        );
      })}
    </div>
  );
}

function useGameAction<TInput>(code: string, action: (input: TInput) => Promise<{ ok: boolean; error?: string }>) {
  const queryClient = useQueryClient();
  const { t } = useLocale();
  const mutation = useMutation({
    mutationFn: action,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["game", code] }),
  });
  const error = mutation.isError
    ? t.genericError
    : mutation.data && !mutation.data.ok
      ? (mutation.data.error ?? null)
      : null;
  return { mutation, error };
}

function ErrorLine({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-3 text-sm font-medium text-destructive">
      {error}
    </p>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = useLocale();
  return (
    <section className="rounded-3xl bg-card p-8 text-center text-card-foreground shadow-2xl">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-muted-foreground">{children}</p>
      <Link to="/" className={cn(primaryButton, "mt-6")}>
        {t.backHome}
      </Link>
    </section>
  );
}

function JoinForm({
  code,
  playerCount,
  onJoined,
}: {
  code: string;
  playerCount: number;
  onJoined: (session: StoredSession) => void;
}) {
  const join = useServerFn(joinGame);
  const { t } = useLocale();
  const [name, setName] = useState("");
  const { mutation, error } = useGameAction(code, async (playerName: string) => {
    const result = await join({ data: { code, name: playerName } });
    if (result.ok) {
      saveSession(result.session);
      onJoined(result.session);
    }
    return result;
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) mutation.mutate(name.trim());
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 rounded-3xl bg-card p-8 text-card-foreground shadow-2xl"
    >
      <p className="text-sm font-bold tracking-widest text-primary uppercase">
        {t.gameLabel(code)}
      </p>
      <h1 className="font-display text-3xl font-bold">{t.joinHeading}</h1>
      <p className="text-muted-foreground">{t.waitingCount(playerCount)}</p>
      <label className="mt-2 text-sm font-bold" htmlFor="player-name">
        {t.yourName}
      </label>
      <input
        id="player-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={20}
        autoComplete="off"
        autoFocus
        className={fieldClass}
      />
      <ErrorLine error={error} />
      <button type="submit" disabled={!name.trim() || mutation.isPending} className={primaryButton}>
        {t.joinButton}
      </button>
    </form>
  );
}

function Lobby({
  state,
  creds,
  onSendReaction,
}: {
  state: GameState;
  creds: Creds;
  onSendReaction: (emoji: string) => void;
}) {
  const start = useServerFn(startGame);
  const finishDemo = useServerFn(finishGameDemo);
  const { t } = useLocale();
  const { mutation, error } = useGameAction(state.code, () => start({ data: creds }));
  const demoEndAction = useGameAction(state.code, () => finishDemo({ data: creds }));
  const [copied, setCopied] = useState(false);
  const isLocalhost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="text-center">
      <p className="text-sm font-bold tracking-[0.3em] text-accent uppercase">{t.lobbyCodeLabel}</p>
      <h1 className="mt-2 font-display text-7xl font-bold tracking-[0.2em] sm:text-8xl">
        {state.code}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-foreground/80">{t.lobbyInvite}</p>
      <button
        type="button"
        onClick={copyLink}
        className="mt-4 rounded-full border border-accent/60 px-5 py-2 text-sm font-bold text-accent transition hover:bg-accent/10 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        {copied ? t.linkCopied : t.copyLink}
      </button>

      <div className="mt-8 rounded-3xl bg-card p-6 text-left text-card-foreground shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">
            {t.joinedPlayers(state.players.length)}
          </h2>
          <ReactionBar onSend={onSendReaction} />
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {state.players.map((player) => (
            <li
              key={player.id}
              className={cn(
                "max-w-full truncate rounded-full px-4 py-1.5 font-medium",
                player.id === state.me?.id ? "bg-accent/50" : "bg-secondary",
              )}
            >
              {player.name}
            </li>
          ))}
        </ul>
      </div>

      {state.me?.isHost ? (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => mutation.mutate(undefined)}
              disabled={mutation.isPending}
              className={primaryButton}
            >
              {t.startQuiz}
            </button>
            {isLocalhost && (
              <button
                type="button"
                onClick={() => demoEndAction.mutation.mutate(undefined)}
                disabled={demoEndAction.mutation.isPending}
                className="rounded-full border border-foreground/25 px-4 py-2.5 text-xs font-bold text-foreground/80 transition hover:bg-foreground/10"
              >
                Test: Direkt zum Endstand
              </button>
            )}
          </div>
          <ErrorLine error={error || demoEndAction.error} />
        </>
      ) : (
        <p className="mt-8 text-foreground/80">{t.hostWillStart}</p>
      )}
    </section>
  );
}

function Playing({
  state,
  creds,
  onSendReaction,
}: {
  state: GameState;
  creds: Creds;
  onSendReaction: (emoji: string) => void;
}) {
  const submit = useServerFn(submitAnswer);
  const reveal = useServerFn(revealAnswer);
  const next = useServerFn(nextQuestion);
  const setCorrect = useServerFn(setAnswerCorrect);
  const { t } = useLocale();
  const answer = useGameAction(state.code, (given: string) => submit({ data: { ...creds, given } }));
  const revealAction = useGameAction(state.code, () => reveal({ data: creds }));
  const nextAction = useGameAction(state.code, () => next({ data: creds }));
  const judgeAction = useGameAction(
    state.code,
    ({ targetPlayerId, correct }: { targetPlayerId: string; correct: boolean }) =>
      setCorrect({ data: { ...creds, targetPlayerId, correct } }),
  );
  const [typed, setTyped] = useState("");

  const question = state.question;
  if (!question) return null;
  const number = state.currentIndex + 1;
  const isLast = number === state.total;
  const isHost = state.me?.isHost ?? false;
  const given = state.myAnswer?.given ?? (answer.mutation.isPending ? answer.mutation.variables : undefined);
  const locked = isHost || given !== undefined || state.revealed;
  const answeredCount = state.players.filter((p) => p.answered).length;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!locked && typed.trim()) answer.mutation.mutate(typed.trim());
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-4 text-sm">
        <span className="font-bold tracking-widest text-accent uppercase">{question.category}</span>
        <span className="text-foreground/70">{t.questionProgress(number, state.total)}</span>
      </div>
      <div
        className="mb-6 h-1.5 overflow-hidden rounded-full bg-foreground/15"
        role="progressbar"
        aria-label={t.progressLabel}
        aria-valuemin={0}
        aria-valuemax={state.total}
        aria-valuenow={number}
      >
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${(number / state.total) * 100}%` }}
        />
      </div>

      <div className="rounded-3xl bg-card p-6 text-card-foreground shadow-2xl sm:p-8">
        <h1 className="font-display text-2xl leading-snug font-bold text-balance sm:text-3xl">
          {question.text}
        </h1>

        {question.type === "choice" ? (
          <ul className="mt-6 grid gap-3">
            {question.options.map((option, i) => {
              const isPicked = given === option;
              const isCorrect = state.solution?.correctIndex === i;
              return (
                <li key={option}>
                  <button
                    type="button"
                    disabled={locked}
                    aria-pressed={isPicked}
                    onClick={() => answer.mutation.mutate(option)}
                    className={cn(
                      "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 text-left text-base font-medium transition focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                      !locked && "hover:border-primary hover:bg-secondary",
                      !state.revealed && !isHost && isPicked && "border-accent bg-accent/25",
                      !state.revealed && !isHost && locked && !isPicked && "opacity-55",
                      state.revealed && isCorrect && "border-success bg-success/10",
                      state.revealed && !isHost && isPicked && !isCorrect && "border-destructive bg-destructive/10",
                      state.revealed && !isCorrect && (isHost || !isPicked) && "opacity-55",
                    )}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="min-w-0">{option}</span>
                    {state.revealed && isCorrect ? (
                      <Check className="size-5 shrink-0 text-success" aria-label={t.correctAria} />
                    ) : state.revealed && isPicked ? (
                      <X className="size-5 shrink-0 text-destructive" aria-label={t.wrongAria} />
                    ) : (
                      <span />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : !isHost ? (
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={given ?? typed}
              onChange={(event) => setTyped(event.target.value)}
              disabled={locked}
              autoComplete="off"
              aria-label={t.yourAnswerPlaceholder}
              placeholder={t.yourAnswerPlaceholder}
              className={cn(fieldClass, "flex-1")}
            />
            {!locked && (
              <button type="submit" disabled={!typed.trim()} className={primaryButton}>
                {t.submitAnswer}
              </button>
            )}
          </form>
        ) : null}
        <ErrorLine error={answer.error} />

        <div className="mt-6" role="status">
          {state.revealed ? (
            <>
              {!isHost && (
                <p
                  className={cn(
                    "flex items-center gap-2 text-lg font-bold",
                    state.myAnswer?.correct ? "text-success" : "text-destructive",
                  )}
                >
                  {state.myAnswer?.correct ? <Check className="size-5" /> : <X className="size-5" />}
                  {state.myAnswer?.correct
                    ? t.resultCorrect
                    : state.myAnswer
                      ? t.resultWrong
                      : t.resultNoAnswer}
                </p>
              )}
              <p className={cn("text-muted-foreground", !isHost && "mt-1", isHost && "text-lg")}>
                {t.solutionLabel}{" "}
                <span className="font-bold text-card-foreground">{state.solution?.text}</span>
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">
              {given !== undefined ? t.answerSubmitted : ""}
              {t.answeredCount(answeredCount, state.players.length)}
            </p>
          )}
        </div>

        {isHost && state.revealed && state.players.length > 0 && (
          <div className="mt-5 rounded-2xl border border-border/80 bg-secondary/45 p-4">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {t.reviewTitle}
            </p>
            <ul className="mt-2.5 grid gap-2">
              {state.players.map((player) => {
                const ans = player.answer;
                return (
                  <li
                    key={player.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-card px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-bold">{player.name}:</span>{" "}
                      <span className={ans ? "text-card-foreground" : "text-muted-foreground italic"}>
                        {ans ? `„${ans.given}“` : t.noAnswerGiven}
                      </span>
                    </div>
                    {ans && (
                      <button
                        type="button"
                        disabled={judgeAction.mutation.isPending}
                        onClick={() =>
                          judgeAction.mutation.mutate({
                            targetPlayerId: player.id,
                            correct: !ans.correct,
                          })
                        }
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-50",
                          ans.correct
                            ? "border-success/50 bg-success/15 text-success hover:bg-success/25"
                            : "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20",
                        )}
                      >
                        {ans.correct ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                        {ans.correct ? t.markCorrect : t.markWrong}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <ErrorLine error={judgeAction.error} />
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            {isHost && !state.revealed && (
              <>
                <button
                  type="button"
                  onClick={() => revealAction.mutation.mutate(undefined)}
                  disabled={revealAction.mutation.isPending}
                  className="rounded-full border-2 border-primary px-5 py-2 text-sm font-bold text-primary transition hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-50"
                >
                  {t.revealNow}
                </button>
                <ErrorLine error={revealAction.error} />
              </>
            )}
            {state.revealed &&
              (isHost ? (
                <>
                  <button
                    type="button"
                    onClick={() => nextAction.mutation.mutate(undefined)}
                    disabled={nextAction.mutation.isPending}
                    className={primaryButton}
                  >
                    {isLast ? t.showFinal : t.nextQuestion}
                  </button>
                  <ErrorLine error={nextAction.error} />
                </>
              ) : (
                <p className="text-sm text-muted-foreground">{t.hostWillAdvance}</p>
              ))}
          </div>

          <ReactionBar onSend={onSendReaction} />
        </div>
      </div>

      {state.revealed && (
        <div className="mt-6">
          <Leaderboard players={state.players} meId={state.me?.id ?? null} />
        </div>
      )}
    </section>
  );
}

function Finished({ state }: { state: GameState }) {
  const { t } = useLocale();
  const me = state.players.find((p) => p.id === state.me?.id);
  const ranked = rank(state.players);
  const winners = ranked.filter((p) => p.rank === 1);
  const topWinner = winners[0];

  return (
    <section className="relative text-center">
      <ConfettiCelebration />

      <div style={{ animation: "winner-pop 0.65s cubic-bezier(0.22, 1, 0.36, 1) both" }}>
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full border border-accent/50 bg-accent/20 text-accent shadow-lg">
          <Trophy className="size-8" />
        </div>
        <p className="text-sm font-bold tracking-[0.3em] text-accent uppercase">{t.finalTitle}</p>
        <h1 className="mt-3 font-display text-5xl font-bold sm:text-6xl">
          {me ? t.finalScore(me.score, state.total) : t.finalDone}
        </h1>
        <p className="mt-3 text-lg text-foreground/80">{t.finalThanks}</p>
      </div>

      {topWinner && (
        <div
          style={{ animation: "winner-pop 0.7s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both" }}
          className="mt-8 rounded-3xl border-2 border-accent/70 bg-card p-6 text-card-foreground shadow-2xl"
        >
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-primary uppercase">
            <Crown className="size-4 text-accent" />
            {winners.length === 1 ? t.winnerSingle : t.winnerTie}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-card-foreground sm:text-4xl">
            {winners.map((w) => w.name).join(" & ")}
          </p>
          <p className="mt-1 text-sm font-bold text-muted-foreground">
            {topWinner.score} {topWinner.score === 1 ? t.pointSingular : t.pointPlural}
          </p>
        </div>
      )}

      <div
        style={{ animation: "winner-pop 0.7s 0.28s cubic-bezier(0.22, 1, 0.36, 1) both" }}
        className="mt-6 text-left"
      >
        <Leaderboard
          players={state.players}
          meId={state.me?.id ?? null}
          title={t.finalTitle}
        />
      </div>
      <Link to="/" className={cn(primaryButton, "mt-10")}>
        {t.newGameButton}
      </Link>
    </section>
  );
}

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: ((i * 37) % 94) + 3,
  delay: (i % 7) * 0.22,
  duration: 3.4 + (i % 5) * 0.55,
  sway: ((i % 2 === 0 ? 1 : -1) * (25 + (i % 4) * 18)),
  spin: (i % 2 === 0 ? 1 : -1) * (360 + (i % 3) * 180),
  symbol: i % 4 === 0 ? "✨" : i % 4 === 1 ? "⭐" : null,
  color:
    i % 3 === 0
      ? "bg-accent"
      : i % 3 === 1
        ? "bg-primary"
        : "bg-foreground/90",
}));

function ConfettiCelebration() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {CONFETTI_PIECES.map((p) =>
        p.symbol ? (
          <span
            key={p.id}
            style={
              {
                left: `${p.left}%`,
                top: "-2rem",
                "--sway": `${p.sway}px`,
                "--spin": `${p.spin}deg`,
                animation: `confetti-fall ${p.duration}s ${p.delay}s ease-in forwards`,
              } as CSSProperties
            }
            className="fixed text-lg select-none sm:text-xl"
          >
            {p.symbol}
          </span>
        ) : (
          <span
            key={p.id}
            style={
              {
                left: `${p.left}%`,
                top: "-1.5rem",
                "--sway": `${p.sway}px`,
                "--spin": `${p.spin}deg`,
                animation: `confetti-fall ${p.duration}s ${p.delay}s ease-in forwards`,
              } as CSSProperties
            }
            className={cn("fixed h-3 w-2 rounded-xs", p.color)}
          />
        ),
      )}
    </div>
  );
}
