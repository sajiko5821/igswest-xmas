// Remembers on this device which player you are in a game, so a reload keeps your seat.
export type StoredSession = { gameId: string; code: string; playerId: string; token: string };

const key = (code: string) => `weihnachtsquiz:${code.toUpperCase()}`;

export function loadSession(code: string): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(key(code));
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredSession>;
    if (value.gameId && value.code && value.playerId && value.token) {
      return { gameId: value.gameId, code: value.code, playerId: value.playerId, token: value.token };
    }
  } catch {
    // unreadable storage: treat as not joined
  }
  return null;
}

export function saveSession(session: StoredSession) {
  try {
    window.localStorage.setItem(key(session.code), JSON.stringify(session));
  } catch {
    // storage unavailable: the player stays in until they reload
  }
}
