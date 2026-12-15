/**
 * Registry of Arabic versions of fixed English system sentences (toasts, validation and API errors).
 * Exact-match entries plus patterns for sentences that embed numbers or names ($1, $2 ... = capture groups).
 * Anything not registered is shown in English unchanged.
 */
const exact: Record<string, string> = {};
const patterns: Array<[RegExp, string]> = [];

export function registerMessages(entries: Record<string, string>, patternEntries: Array<[RegExp, string]> = []) {
  Object.assign(exact, entries);
  patterns.push(...patternEntries);
}

/** For sentences that a broader, older pattern would otherwise catch first: these are checked before the rest. */
export function registerPriorityPatterns(patternEntries: Array<[RegExp, string]>) {
  patterns.unshift(...patternEntries);
}

/**
 * Messages that come from the server or from older code spell the currency "SAR". Everything shown to the user uses
 * the Saudi Riyal sign instead (with an invisible left-to-right mark so it always sits to the left of the figure),
 * and the registered sentences are written that way, so incoming text is normalized before it is looked up.
 */
export function normalizeCurrency(message: string): string {
  return message ? message.replace(/(?<![\u20C1\u200E])\bSAR\b/g, '\u200E\u20C1') : message;
}

export function translateMessageToArabic(input: string): string {
  if (!input) return input;
  const message = normalizeCurrency(input);
  const direct = exact[message];
  if (direct) return direct;
  for (const [regex, replacement] of patterns) {
    const match = regex.exec(message);
    if (match) return replacement.replace(/\$(\d)/g, (_, i) => match[Number(i)] ?? '');
  }
  return message;
}
