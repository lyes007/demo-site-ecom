/**
 * Query-string redaction. The raw encoding of non-sensitive parameters is kept on
 * purpose, because Sentinel's feature extraction looks at encoding patterns.
 * Values of sensitive parameters are replaced by a fixed marker.
 */

export const REDACTED = "[REDACTED]";
export const MAX_QUERY_LENGTH = 2048;
export const MAX_PATH_LENGTH = 1024;

const SENSITIVE_NAME =
  /pass|pwd|token|secret|session|auth|api[-_]?key|access[-_]?key|private[-_]?key|cookie|email|phone|card|cvv|ssn|iban/i;

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

export function isSensitiveName(name: string): boolean {
  return SENSITIVE_NAME.test(safeDecode(name));
}

/** `rawQuery` is the query string without the leading "?". */
export function redactQuery(rawQuery: string): string {
  if (!rawQuery) return "";
  const redacted = rawQuery
    .split("&")
    .map((pair) => {
      const eq = pair.indexOf("=");
      const name = eq === -1 ? pair : pair.slice(0, eq);
      if (eq !== -1 && isSensitiveName(name)) return `${name}=${REDACTED}`;
      return pair;
    })
    .join("&");
  return redacted.slice(0, MAX_QUERY_LENGTH);
}
