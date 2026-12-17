export type ScoredAnswer = { playerId: string; questionIndex: number; correct: boolean };

/** One point per correct answer, counting only questions whose solution has been shown. */
export function scoreOf(
  playerId: string,
  answers: ScoredAnswer[],
  currentIndex: number,
  currentRevealed: boolean,
): number {
  return answers.filter(
    (a) =>
      a.playerId === playerId &&
      a.correct &&
      (a.questionIndex < currentIndex || (a.questionIndex === currentIndex && currentRevealed)),
  ).length;
}

/** Ranks by score, highest first; players with equal scores share a rank. */
export function rank<T extends { score: number }>(players: T[]): (T & { rank: number })[] {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  return sorted.map((player) => ({
    ...player,
    rank: sorted.findIndex((other) => other.score === player.score) + 1,
  }));
}
