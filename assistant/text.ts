/** Text helpers: normalising, stemming and typo distance. No dependencies. */

/** Lower case, ASCII only, umlauts written out, punctuation removed. */
export function plain(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`´]/g, "'")
    .replace(/\b(can|won|don|doesn|didn|isn|aren|wasn|haven|hasn|couldn|shouldn|wouldn)'?t\b/g, (_, v: string) =>
      v === "can" ? "can not" : v === "won" ? "will not" : `${v.replace(/n$/, "")} not`)
    .replace(/'(s|m|re|ve|ll|d)\b/g, " ")
    .replace(/(\d)[.,](\d{3})\b/g, "$1$2")
    .replace(/§/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Makes "Muenchen", "München" and "Munchen" the same word. */
export function fold(token: string): string {
  return token.length < 5 ? token : token.replace(/([aou])e/g, "$1");
}

export function stem(token: string): string {
  const t = fold(token);
  if (t.length < 4 || /\d/.test(t)) return t;
  const rules: [RegExp, string][] = [
    [/ies$/, "y"], [/(ss|sh|ch|x)es$/, "$1"], [/ation(s|en)?$/, "at"], [/ing$/, ""],
    [/ungen$/, "ung"], [/ed$/, ""], [/([^s])s$/, "$1"], [/e[nr]$/, ""], [/e$/, ""],
  ];
  for (const [pattern, replacement] of rules) {
    const next = t.replace(pattern, replacement);
    if (next !== t && next.length >= 3) return next.replace(/([b-df-hj-km-np-tv-z])\1$/, "$1").replace(/e$/, "");
  }
  return t;
}

/** Edit distance counting swapped neighbours as one edit. Stops once above `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, before[j - 2] + 1);
      }
      row.push(value);
    }
    if (Math.min(...row) > max) return max + 1;
    before = previous;
    previous = row;
  }
  return previous[b.length];
}

/** Closest known word, or null. Short words are left alone: too many real words are one letter apart. */
export function closest(token: string, vocabulary: Iterable<string>): string | null {
  if (token.length < 5 || /\d/.test(token)) return null;
  const max = token.length >= 9 ? 2 : 1;
  let best: string | null = null;
  let bestDistance = max + 1;
  for (const word of vocabulary) {
    if (word.length < 5 || word[0] !== token[0]) continue;
    const d = distance(token, word, max);
    if (d < bestDistance) {
      best = word;
      bestDistance = d;
    }
  }
  return best;
}
