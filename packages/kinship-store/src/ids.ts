// Small dependency-free id generator. Good enough for local, offline
// capture; a globally-unique scheme arrives with sync (ADR-0004 follow-up).
export function genId(prefix = "p"): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36).slice(-4);
  return `${prefix}_${rand}${time}`;
}
