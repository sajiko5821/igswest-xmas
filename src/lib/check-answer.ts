export type TextAnswer = { kind: "text"; accepted: string[] };
export type NumberAnswer = { kind: "number"; value: number };

/** Lowercase, drop accents and punctuation, and treat ae/oe/ue like a/o/u so "Gloegg", "Glögg" and "Glogg" match. */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ae/g, "a")
    .replace(/oe/g, "o")
    .replace(/ue/g, "u")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function checkAnswer(input: string, answer: TextAnswer | NumberAnswer): boolean {
  if (answer.kind === "number") {
    const match = /\d+(?:[.,]\d+)?/.exec(input);
    if (!match) return false;
    const value = Number.parseFloat(match[0].replace(",", "."));
    return Math.abs(value - answer.value) < 0.005;
  }
  const given = normalize(input);
  if (!given) return false;
  return answer.accepted.some((option) => {
    const wanted = normalize(option);
    return ` ${given} `.includes(` ${wanted} `);
  });
}
