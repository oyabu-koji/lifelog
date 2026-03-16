import { describe, expect, it } from 'vitest';
import {
  ValidationError,
  normalizeEventInput,
  validateEventInput,
} from './validateEventInput.js';

describe('validateEventInput', () => {
  it('写真URIがない場合はPHOTO_REQUIREDを投げる', () => {
    expect(() => validateEventInput({})).toThrowError(ValidationError);
    expect(() => validateEventInput({})).toThrowError('Photo is required');
  });

  it('写真URIがあれば保存可能な入力として扱う', () => {
    const result = validateEventInput({ photoUri: 'file:///photo.jpg' });
    expect(result).toBe(true);
  });
});

describe('normalizeEventInput', () => {
  it('空文字の任意項目をundefinedへ正規化する', () => {
    const result = normalizeEventInput({
      photoUri: ' file:///photo.jpg ',
      audioUri: ' ',
      addressText: ' ',
    });

    expect(result).toEqual({
      photoUri: 'file:///photo.jpg',
      audioUri: undefined,
      latitude: undefined,
      longitude: undefined,
      addressText: undefined,
    });
  });
});
