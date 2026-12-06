import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CreditBalance, remainingPercent } from '../src/credits.js';

const snapshot = (percent, extras = {}) => ({token_based_billing:true, quota_snapshots:{premium_interactions:{percent_remaining:percent, ...extras}}});
const account = refresh => ({kind:'grant', payload:{type:'oauth', refresh}});
const tick = () => new Promise(resolve => setImmediate(resolve));

test('keeps zero and fractional balances and excludes legacy and unmetered quotas', () => {
  assert.equal(remainingPercent(snapshot(0)), 0);
  assert.equal(remainingPercent(snapshot(12.3)), 12.3);
  for (const data of [snapshot(101), snapshot(null), snapshot(100,{unlimited:true}), snapshot(90,{token_based_billing:false}), {}]) assert.equal(remainingPercent(data), null);
});

test('shares quota requests and ignores late replies after switching accounts', async () => {
  const requests = [];
  const credits = new CreditBalance(() => new Promise(resolve => requests.push(resolve)));
  const first = account('a'), second = account('b');
  assert.equal(credits.read(first).state, 'loading');
  credits.read(first, true);
  assert.equal(requests.length, 1);
  credits.read(second);
  requests[1](Response.json(snapshot(0)));
  await tick();
  requests[0](Response.json(snapshot(75)));
  await tick();
  assert.deepEqual(credits.read(second), {state:'ready', percent:0});
  credits.read(second, true);
  requests[2](new Response('', {status:403}));
  await tick();
  assert.deepEqual(credits.read(second), {state:'unavailable'});
  assert.equal(credits.read(undefined), null);
});
