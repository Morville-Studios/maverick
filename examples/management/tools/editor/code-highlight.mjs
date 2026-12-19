const keywords = new Set('abstract as async await boolean break case catch class const constructor continue debugger declare default delete do else enum export extends false finally for from function get if implements import in instanceof interface let new null number of private protected public readonly return set static string super switch this throw true try type typeof undefined var void while yield'.split(' '));

/** Tokenizes display text only; source and editing remain owned by the textarea. */
export function highlightTokens(source) {
  const tokens = [];
  const pattern = /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:\\[\s\S]|[^'\\])*'?|"(?:\\[\s\S]|[^"\\])*"?|`(?:\\[\s\S]|[^`\\])*`?|\b(?:0[xob][\da-f]+|\d+(?:\.\d+)?)\b|[A-Za-z_$][\w$]*/gi;
  let offset = 0, match;
  while ((match = pattern.exec(source))) {
    if (match.index > offset) tokens.push({ text: source.slice(offset, match.index), kind: '' });
    const text = match[0];
    const kind = text.startsWith('//') || text.startsWith('/*') ? 'comment' : /^['"`]/.test(text) ? 'string' : /^\d/.test(text) ? 'number' : keywords.has(text) ? 'keyword' : '';
    tokens.push({ text, kind }); offset = pattern.lastIndex;
  }
  if (offset < source.length) tokens.push({ text: source.slice(offset), kind: '' });
  return tokens;
}
