import { describe, expect, it } from 'vitest';
import {
  evaluatePermission,
  summarizePermissionResults,
} from './permissionService.js';

describe('evaluatePermission', () => {
  it('location deniedは保存継続可能として扱う', () => {
    const result = evaluatePermission({ type: 'location', status: 'denied' });
    expect(result.allowed).toBe(false);
    expect(result.canProceed).toBe(true);
    expect(result.fallbackAction).toBe('save_without_location');
  });

  it('camera deniedは保存開始不可として扱う', () => {
    const result = evaluatePermission({ type: 'camera', status: 'denied' });
    expect(result.allowed).toBe(false);
    expect(result.canProceed).toBe(false);
    expect(result.fallbackAction).toBe('use_photo_library');
  });

  it('不明なstatusはunavailableとして扱う', () => {
    const result = evaluatePermission({ type: 'audio', status: 'unknown' });
    expect(result.status).toBe('unavailable');
    expect(result.message).toContain('録音');
  });
});

describe('summarizePermissionResults', () => {
  it('複数権限の評価を配列で返す', () => {
    const result = summarizePermissionResults([
      { type: 'photo', status: 'granted' },
      { type: 'location', status: 'denied' },
    ]);

    expect(result).toHaveLength(2);
    expect(result[0].allowed).toBe(true);
    expect(result[1].fallbackAction).toBe('save_without_location');
  });
});
