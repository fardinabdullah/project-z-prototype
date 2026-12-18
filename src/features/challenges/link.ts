/**
 * Share links carry the whole challenge in the address, so no server is needed:
 * #/projectile?challenge=marsTarget&seed=57&tries=3
 */
export interface ChallengeLink {
  challenge: string;
  seed: number;
  /** The sharer's score, if they solved it. */
  tries?: number;
}

export function challengeUrl(base: string, experiment: string, link: ChallengeLink): string {
  const query = new URLSearchParams({ challenge: link.challenge, seed: String(link.seed) });
  if (link.tries !== undefined) query.set('tries', String(link.tries));
  return `${base}#/${experiment}?${query}`;
}

/** Read a link's query string. Bad or missing values give null rather than a broken challenge. */
export function parseChallenge(query: string): ChallengeLink | null {
  const params = new URLSearchParams(query);
  const challenge = params.get('challenge');
  const seed = Number(params.get('seed') ?? 0);
  const tries = Number(params.get('tries'));
  if (!challenge || !/^\w+$/.test(challenge) || !Number.isInteger(seed) || seed < 0 || seed > 1e6) {
    return null;
  }
  return {
    challenge,
    seed,
    ...(Number.isInteger(tries) && tries > 0 && tries < 1000 ? { tries } : {}),
  };
}
