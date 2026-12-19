import { test } from 'node:test';
import assert from 'node:assert/strict';
import { highlightTokens } from '../code-highlight.mjs';

test('code highlighting preserves exact text and classifies comments, literals and keywords', () => {
  const source = "export const message = '<img src=x>';\n/* multi\nline */ let n = 12; // end\n";
  const tokens = highlightTokens(source);
  assert.equal(tokens.map(token => token.text).join(''), source);
  assert.ok(tokens.some(token => token.kind === 'keyword' && token.text === 'export'));
  assert.ok(tokens.some(token => token.kind === 'string' && token.text.includes('<img')));
  assert.ok(tokens.some(token => token.kind === 'comment' && token.text.includes('multi\nline')));
  assert.ok(tokens.some(token => token.kind === 'number' && token.text === '12'));
});
