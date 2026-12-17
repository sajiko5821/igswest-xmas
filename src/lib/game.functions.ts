import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import * as game from "./game.server";

const name = z.string().trim().min(1).max(20);
const code = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{4}$/);
const creds = z.object({ gameId: z.uuid(), playerId: z.uuid(), token: z.uuid() });

export const createGame = createServerFn({ method: "POST" }).handler(() => game.createGame());

export const joinGame = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code, name }).parse(d))
  .handler(({ data }) => game.joinGame(data.code, data.name));

const locale = z.enum(["de", "en", "es"]).optional().default("de");

export const getGameState = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code,
        who: z.object({ playerId: z.uuid(), token: z.uuid() }).nullable(),
        locale,
      })
      .parse(d),
  )
  .handler(({ data }) => game.getState(data.code, data.who, data.locale));

export const startGame = createServerFn({ method: "POST" })
  .inputValidator((d) => creds.parse(d))
  .handler(({ data }) => game.startGame(data));

export const submitAnswer = createServerFn({ method: "POST" })
  .inputValidator((d) => creds.extend({ given: z.string().trim().min(1).max(200) }).parse(d))
  .handler(({ data }) => game.submitAnswer(data, data.given));

export const revealAnswer = createServerFn({ method: "POST" })
  .inputValidator((d) => creds.parse(d))
  .handler(({ data }) => game.revealAnswer(data));

export const nextQuestion = createServerFn({ method: "POST" })
  .inputValidator((d) => creds.parse(d))
  .handler(({ data }) => game.nextQuestion(data));

export const setAnswerCorrect = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    creds.extend({ targetPlayerId: z.uuid(), correct: z.boolean() }).parse(d),
  )
  .handler(({ data }) => game.setAnswerCorrect(data, data.targetPlayerId, data.correct));

export const finishGameDemo = createServerFn({ method: "POST" })
  .inputValidator((d) => creds.parse(d))
  .handler(({ data }) => game.finishGameDemo(data));
