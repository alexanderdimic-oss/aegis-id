export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }
  return dp[m][n];
}

export function findSimilar(
  target: string,
  candidates: string[],
  maxResults = 6,
): Array<{ mpn: string; distance: number; confidence: number }> {
  const normalized = target.trim().toUpperCase();
  if (!normalized) return [];

  return candidates
    .filter((c) => c.toUpperCase() !== normalized)
    .map((mpn) => {
      const distance = levenshtein(normalized, mpn.toUpperCase());
      const maxLen = Math.max(normalized.length, mpn.length);
      const confidence = Math.max(0, Math.round((1 - distance / maxLen) * 100));
      return { mpn, distance, confidence };
    })
    .filter((r) => r.distance <= Math.max(4, Math.floor(normalized.length * 0.4)))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, maxResults);
}

export function getAutocompleteSuggestions(
  query: string,
  inventory: string[],
  limit = 6,
): string[] {
  const q = query.trim().toUpperCase();
  if (!q) return [];

  const startsWith = inventory.filter((m) => m.toUpperCase().startsWith(q));
  const contains = inventory.filter(
    (m) => !m.toUpperCase().startsWith(q) && m.toUpperCase().includes(q),
  );

  return [...startsWith, ...contains].slice(0, limit);
}
