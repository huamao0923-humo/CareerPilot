import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeRedirectPath } from './safe-redirect.ts';

test('保留站內路徑、查詢字串與錨點', () => {
  for (const path of ['/', '/progress/new?company=1', '/interview/roles/test-role?page=2#practice-5'])
    assert.equal(safeRedirectPath(path), path);
});

test('登入後不導向 API', () => {
  for (const value of ['/api', '/api/auth/oauth/line/start?link=1', '/x/../api/auth/oauth/line/start', '/%61pi/auth', '/API/auth'])
    assert.equal(safeRedirectPath(value), '/', value);
  assert.equal(safeRedirectPath('/apis'), '/apis');
});

test('外站或不是路徑時回到首頁', () => {
  for (const value of [undefined, '', 'https://evil.example', '//evil.example', '/.//evil.example#qa', '/\\evil.example', '#qa'])
    assert.equal(safeRedirectPath(value), '/', String(value));
});
