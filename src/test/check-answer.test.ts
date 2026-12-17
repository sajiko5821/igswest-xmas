import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/lib/check-answer";
import type { NumberAnswer, TextAnswer } from "@/lib/check-answer";
import { rank, scoreOf } from "@/lib/scoring";

const answers: Record<string, TextAnswer | NumberAnswer> = {
  "film-2": { kind: "text", accepted: ["Ebenezer Scrooge", "Scrooge"] },
  "film-3": { kind: "text", accepted: ["Stirb langsam", "Die Hard"] },
  "musik-2": { kind: "text", accepted: ["Wham"] },
  "tradition-1": { kind: "text", accepted: ["Mistel", "Mistelzweig"] },
  "tradition-3": { kind: "text", accepted: ["Glögg", "Glogg"] },
  "fakten-3": { kind: "number", value: 4.6 },
};

const answerOf = (id: string) => {
  const answer = answers[id];
  if (!answer) throw new Error(`no answer ${id}`);
  return answer;
};

describe("checkAnswer", () => {
  it("accepts both listed solutions for Scrooge", () => {
    expect(checkAnswer("Ebenezer Scrooge", answerOf("film-2"))).toBe(true);
    expect(checkAnswer("scrooge", answerOf("film-2"))).toBe(true);
    expect(checkAnswer("Grinch", answerOf("film-2"))).toBe(false);
  });

  it("accepts Stirb langsam and Die Hard", () => {
    expect(checkAnswer("stirb langsam", answerOf("film-3"))).toBe(true);
    expect(checkAnswer("Die Hard", answerOf("film-3"))).toBe(true);
  });

  it("accepts Wham with or without exclamation mark", () => {
    expect(checkAnswer("Wham!", answerOf("musik-2"))).toBe(true);
    expect(checkAnswer("wham", answerOf("musik-2"))).toBe(true);
  });

  it("accepts Glögg and Glogg", () => {
    expect(checkAnswer("Glögg", answerOf("tradition-3"))).toBe(true);
    expect(checkAnswer("Glogg", answerOf("tradition-3"))).toBe(true);
    expect(checkAnswer("Glühwein", answerOf("tradition-3"))).toBe(false);
  });

  it("accepts Mistel and Mistelzweig", () => {
    expect(checkAnswer("Mistel", answerOf("tradition-1"))).toBe(true);
    expect(checkAnswer("Mistelzweig", answerOf("tradition-1"))).toBe(true);
  });

  it("accepts 4,60 Euro for the Glühwein price and rejects other prices", () => {
    expect(checkAnswer("4,60", answerOf("fakten-3"))).toBe(true);
    expect(checkAnswer("rund 4.60 €", answerOf("fakten-3"))).toBe(true);
    expect(checkAnswer("4,50", answerOf("fakten-3"))).toBe(false);
    expect(checkAnswer("", answerOf("fakten-3"))).toBe(false);
  });
});

describe("scoring", () => {
  const given = [
    { playerId: "a", questionIndex: 0, correct: true },
    { playerId: "a", questionIndex: 1, correct: true },
    { playerId: "b", questionIndex: 0, correct: false },
    { playerId: "b", questionIndex: 1, correct: true },
  ];

  it("gives one point per correct answer, only once the solution is shown", () => {
    expect(scoreOf("a", given, 1, false)).toBe(1);
    expect(scoreOf("a", given, 1, true)).toBe(2);
    expect(scoreOf("b", given, 1, true)).toBe(1);
  });

  it("ranks by points and lets equal scores share a rank", () => {
    const ranked = rank([
      { name: "x", score: 3 },
      { name: "y", score: 7 },
      { name: "z", score: 3 },
    ]);
    expect(ranked.map((p) => [p.name, p.rank])).toEqual([
      ["y", 1],
      ["x", 2],
      ["z", 2],
    ]);
  });
});
