import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkCallback, isInAppBrowser, isLoginProvider, oauthErrorFromStatus, oauthErrorMessage } from './oauth.ts';

const attempt = { provider: 'google', state: 's', nonce: 'n', codeVerifier: 'v', from: '/', link: false };
const check = (query, value = attempt, provider = 'google') => checkCallback(value, provider, new URLSearchParams(query));

test('state 相符才取用授權碼', () => {
  assert.deepEqual(check({ state: 's', code: 'c' }), { code: 'c' });
  assert.deepEqual(check({ state: 'other', code: 'c' }), { error: 'failed' });
  assert.deepEqual(check({ code: 'c' }), { error: 'failed' });
  assert.deepEqual(check({ state: '', code: 'c' }, { ...attempt, state: '' }), { error: 'failed' });
  assert.deepEqual(check({ code: 'c' }, { ...attempt, state: undefined }), { error: 'failed' });
  assert.deepEqual(check({ state: 's', code: 'c' }, null), { error: 'expired' });
});

test('用 A 開始的登入不能拿 B 的回呼來完成', () => {
  assert.deepEqual(check({ state: 's', code: 'c' }, attempt, 'line'), { error: 'failed' });
});

test('使用者取消與其他錯誤分開說明', () => {
  assert.deepEqual(check({ state: 's', error: 'access_denied' }), { error: 'cancelled' });
  assert.deepEqual(check({ state: 's', error: 'ACCESS_DENIED' }), { error: 'cancelled' });
  assert.deepEqual(check({ state: 's', error: 'server_error', code: 'c' }), { error: 'failed' });
  assert.deepEqual(check({ state: 's' }), { error: 'failed' });
});

test('認得 App 內建瀏覽器', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
  for (const app of ['Safari Line/14.10.0', 'Mobile/15E148 [FBAN/FBIOS;FBAV/400.0]', 'Mobile/15E148 Instagram 300.0'])
    assert.equal(isInAppBrowser(`${iphone} ${app}`), true, app);
  assert.equal(isInAppBrowser(`${iphone} Version/18.0 Mobile/15E148 Safari/604.1`), false);
  assert.equal(isInAppBrowser('Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36 Online/1'), false);
  assert.equal(isInAppBrowser(null), false);
});

test('只認得有提供的登入方式與錯誤代碼', () => {
  assert.equal(isLoginProvider('line'), true);
  for (const value of ['facebook', 'constructor', undefined]) assert.equal(isLoginProvider(value), false);
  assert.equal(oauthErrorMessage('toString'), undefined);
  assert.equal(oauthErrorMessage(undefined), undefined);
  assert.match(oauthErrorMessage(oauthErrorFromStatus(409, false)), /Email 已經註冊過/);
  assert.match(oauthErrorMessage(oauthErrorFromStatus(409, true)), /沒有連結成功/);
  assert.equal(oauthErrorFromStatus(400, false), 'failed');
  assert.equal(oauthErrorFromStatus(403, false), 'suspended');
  assert.equal(oauthErrorFromStatus(429, false), 'busy');
  assert.equal(oauthErrorFromStatus(502, true), 'unavailable');
});
