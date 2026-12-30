import { AppError } from '../utils/app-error.js';
import { HTTP_LIMITS } from '../config/limits.js';

export function assertSafeJson(buffer: Buffer): void {
  let text: string;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(buffer); }
  catch { throw new AppError('VALIDATION_ERROR'); }
  let index = 0;
  const fail = (): never => { throw new AppError('VALIDATION_ERROR'); };
  const space = () => { while (index < text.length && /[\t\r\n ]/.test(text[index] ?? '')) index++; };
  const take = (character: string) => {
    space();
    if (text[index] !== character) fail();
    index++;
  };
  const string = (): string => {
    space();
    if (text[index] !== '"') return fail();
    const start = index++;
    while (index < text.length) {
      const character = text[index++];
      if (character === '\\') { index++; continue; }
      if (character === '"') {
        try {
          const decoded: unknown = JSON.parse(text.slice(start, index));
          return typeof decoded === 'string' ? decoded : fail();
        } catch { return fail(); }
      }
    }
    return fail();
  };
  const value = (depth: number): void => {
    space();
    const character = text[index];
    if (character === '{' || character === '[') {
      if (depth > HTTP_LIMITS.jsonDepth) fail();
      index++;
      const object = character === '{';
      const closing = object ? '}' : ']';
      const keys = new Set<string>();
      space();
      if (text[index] === closing) { index++; return; }
      while (index < text.length) {
        if (object) {
          const key = string();
          if (keys.has(key) || ['__proto__', 'constructor', 'prototype'].includes(key) ||
              key.startsWith('$') || key.includes('.')) fail();
          keys.add(key);
          take(':');
        }
        value(depth + 1);
        space();
        if (text[index] === closing) { index++; return; }
        take(',');
      }
      return fail();
    }
    if (character === '"') { string(); return; }
    for (const literal of ['true', 'false', 'null']) {
      if (text.startsWith(literal, index)) { index += literal.length; return; }
    }
    const number = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(index));
    if (!number) return fail();
    if (!Number.isFinite(Number(number[0]))) fail();
    index += number[0].length;
  };
  space();
  if (text[index] !== '{') fail();
  value(1);
  space();
  if (index !== text.length) fail();
}
