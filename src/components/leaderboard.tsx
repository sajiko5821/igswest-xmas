import { useLocale } from "@/lib/i18n";
import { rank } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export function Leaderboard({
  players,
  meId,
  title,
}: {
  players: { id: string; name: string; score: number }[];
  meId: string | null;
  title?: string;
}) {
  const { t } = useLocale();
  const heading = title ?? t.leaderboardTitle;
  return (
    <section
      aria-label={heading}
      className="rounded-3xl bg-card p-6 text-card-foreground shadow-2xl"
    >
      <h2 className="font-display text-xl font-bold">{heading}</h2>
      <ol className="mt-3 grid gap-2">
        {rank(players).map((player) => (
          <li
            key={player.id}
            className={cn(
              "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-3 py-2",
              player.id === meId ? "bg-accent/40 font-bold" : "bg-secondary",
            )}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-sm font-bold">
              {player.rank}
            </span>
            <span className="min-w-0 truncate">
              {player.name}
              {player.id === meId && t.youSuffix}
            </span>
            <span className="shrink-0 font-bold">
              {player.score} {player.score === 1 ? t.pointSingular : t.pointPlural}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
