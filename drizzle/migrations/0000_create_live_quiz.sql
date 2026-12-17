CREATE TABLE public.games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'playing', 'finished')),
  current_index integer NOT NULL DEFAULT 0,
  revealed boolean NOT NULL DEFAULT false,
  host_player_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.games TO service_role;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  name text NOT NULL,
  token uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX players_game_name_idx ON public.players (game_id, lower(name));
GRANT ALL ON public.players TO service_role;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  question_index integer NOT NULL,
  given text NOT NULL,
  correct boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_id, question_index)
);
CREATE INDEX answers_game_id_idx ON public.answers (game_id, question_index);
GRANT ALL ON public.answers TO service_role;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;

-- Data-free doorbell: tells every device in a game to refetch through the server.
CREATE FUNCTION public.ring_game() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  gid uuid;
BEGIN
  IF TG_TABLE_NAME = 'games' THEN gid := NEW.id; ELSE gid := NEW.game_id; END IF;
  PERFORM realtime.send('{}'::jsonb, 'changed', 'game:' || gid::text, false);
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.ring_game() FROM public, anon, authenticated;

CREATE TRIGGER games_ring AFTER UPDATE ON public.games FOR EACH ROW EXECUTE FUNCTION public.ring_game();
CREATE TRIGGER players_ring AFTER INSERT ON public.players FOR EACH ROW EXECUTE FUNCTION public.ring_game();
CREATE TRIGGER answers_ring AFTER INSERT ON public.answers FOR EACH ROW EXECUTE FUNCTION public.ring_game();