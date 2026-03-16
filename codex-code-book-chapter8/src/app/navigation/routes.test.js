import { describe, expect, it } from 'vitest';
import { createMainRoutes, ROUTES } from './routes.js';

describe('routes', () => {
  it('MVPの主要画面ルートを定義する', () => {
    expect(createMainRoutes()).toEqual([
      ROUTES.HOME,
      ROUTES.ADD_ENTRY,
      ROUTES.ENTRY_DETAIL,
      ROUTES.MAP,
    ]);
  });
});
