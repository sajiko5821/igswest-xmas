import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import { createGame } from "@/lib/game.functions";
import { saveSession } from "@/lib/game-session";
import { QUIZ_CATEGORIES, QUIZ_NAME, QUIZ_QUESTION_COUNT } from "@/lib/quiz-meta";
import { fieldClass, primaryButton } from "@/components/quiz-styles";

const description =
  "Spielt live gegeneinander: 15 Weihnachtsfragen zu Film, Musik, Traditionen sowie Zahlen und Fakten – jede Person am eigenen Handy, mit gemeinsamer Rangliste.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${QUIZ_NAME} – live gegeneinander spielen` },
      { name: "description", content: description },
      { property: "og:title", content: QUIZ_NAME },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const create = useServerFn(createGame);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  const createMutation = useMutation({
    mutationFn: (playerName: string) => create({ data: { name: playerName } }),
    onSuccess: (result) => {
      if (!result.ok) return;
      saveSession(result.session);
      void navigate({ to: "/spiel/$code", params: { code: result.session.code } });
    },
  });
  const error = createMutation.isError
    ? "Das hat gerade nicht geklappt. Bitte versuch es noch einmal."
    : createMutation.data && !createMutation.data.ok
      ? createMutation.data.error
      : null;

  const onCreate = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) createMutation.mutate(name.trim());
  };
  const onJoin = (event: FormEvent) => {
    event.preventDefault();
    const clean = code.trim().toUpperCase();
    if (clean.length === 4) void navigate({ to: "/spiel/$code", params: { code: clean } });
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-10">
      <header className="text-center">
        <p className="text-sm font-bold tracking-[0.3em] text-accent uppercase">Live gegeneinander</p>
        <h1 className="mt-4 font-display text-5xl leading-tight font-bold text-balance sm:text-6xl">
          {QUIZ_NAME}
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-foreground/80">
          {QUIZ_QUESTION_COUNT} Fragen, alle spielen gleichzeitig am eigenen Handy – wer holt die
          meisten Punkte?
        </p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {QUIZ_CATEGORIES.map((category) => (
            <li
              key={category}
              className="rounded-full border border-accent/50 px-4 py-1.5 text-sm font-medium text-accent"
            >
              {category}
            </li>
          ))}
        </ul>
      </header>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <form
          onSubmit={onCreate}
          className="flex flex-col gap-3 rounded-3xl bg-card p-6 text-card-foreground shadow-2xl"
        >
          <h2 className="font-display text-2xl font-bold">Neues Spiel</h2>
          <p className="text-sm text-muted-foreground">
            Du leitest die Runde, spielst selbst mit und lädst die anderen per Code ein.
          </p>
          <label className="mt-1 text-sm font-bold" htmlFor="host-name">
            Dein Name
          </label>
          <input
            id="host-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={20}
            autoComplete="off"
            className={fieldClass}
          />
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!name.trim() || createMutation.isPending}
            className={primaryButton}
          >
            Spiel erstellen
          </button>
        </form>

        <form
          onSubmit={onJoin}
          className="flex flex-col gap-3 rounded-3xl bg-card p-6 text-card-foreground shadow-2xl"
        >
          <h2 className="font-display text-2xl font-bold">Mitspielen</h2>
          <p className="text-sm text-muted-foreground">
            Gib den Code ein, den dir die Spielleitung genannt hat.
          </p>
          <label className="mt-1 text-sm font-bold" htmlFor="join-code">
            Spielcode
          </label>
          <input
            id="join-code"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            maxLength={4}
            autoComplete="off"
            autoCapitalize="characters"
            className={`${fieldClass} text-center font-display text-2xl font-bold tracking-[0.4em]`}
          />
          <button
            type="submit"
            disabled={code.trim().length !== 4}
            className={`${primaryButton} mt-auto`}
          >
            Beitreten
          </button>
        </form>
      </div>
    </main>
  );
}
