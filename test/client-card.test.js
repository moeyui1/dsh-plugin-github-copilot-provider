import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('the keyed card mounts its login panel only for the selected Copilot provider', () => {
  let render;
  const React = {createElement: (type, props) => ({type,props})};
  const loader = {load: ({factory}) => factory(() => React).apply({
    slots: {
      inject: (_slot, register) => register(),
      register: (options, component) => {
        assert.equal(options.key, 'llm-pi-ai');
        render = component;
      },
    },
  })};
  runInNewContext(readFileSync(new URL('../src/client.js', import.meta.url), 'utf8'), {window:{__ModuleLoader__:loader}});
  for (const configured of [false, true]) {
    const card = provider => render({provider, configured});
    assert.equal(card(undefined), null);
    assert.equal(card({provider:'openai', settingsNs:'llm-pi-ai'}), null);
    const selected = {provider:'github-copilot', settingsNs:'llm-pi-ai'};
    const panel = card(selected);
    assert.equal(typeof panel.type,'function');
    assert.equal(panel.props.provider,selected);
    assert.equal(card({provider:'custom-copilot', settingsNs:'llm-pi-ai'}), null);
  }
});

test('mounting and reopening the saved card refresh credits, ordinary status polls do not', async () => {
  const effects = [], requests = [];
  const card = { firstElementChild: { firstElementChild:{tagName:'SPAN'}, lastElementChild:{tagName:'SPAN'} } };
  const section = { closest: () => card, parentElement: card, nextElementSibling: null };
  let render, poll, notify, disconnected = false;
  const React = {
    createElement: (type, props) => ({type, props}), useRef: () => ({current: section}),
    useState: value => [value, () => {}], useEffect: effect => effects.push(effect),
  };
  const loader = {load: ({factory}) => factory(() => React).apply({slots:{
    inject: (_, register) => register(), register: (_, component) => { render = component; },
  }})};
  const MutationObserver = class {
    constructor(callback) { notify = callback; }
    observe(target) { assert.equal(target, card); }
    disconnect() { disconnected = true; }
  };
  runInNewContext(readFileSync(new URL('../src/client.js', import.meta.url), 'utf8'), {
    window:{__ModuleLoader__:loader}, MutationObserver, setTimeout: callback => { poll = callback; }, clearTimeout() {},
  });
  const rpc = {call: async (_, method, payload) => { requests.push(payload.refreshCredits); return {ok:true,value:{}}; }};
  const panel = render({rpc, provider:{provider:'github-copilot'}});
  panel.type(panel.props);
  const dispose = effects[0]();
  await new Promise(resolve => setImmediate(resolve));
  await poll();
  section.nextElementSibling = {}; notify(); notify();
  section.nextElementSibling = null; notify();
  section.nextElementSibling = {}; notify();
  assert.deepEqual(requests, [true, false, true, true]);
  dispose(); assert.ok(disconnected);
});
