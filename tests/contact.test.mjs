import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import worker from '../worker/index.js';

const request = (email = 'hello@agency.example') => new Request('https://example.test/api/contact', {
  method: 'POST', headers: { Accept: 'application/json' },
  body: new URLSearchParams({ name: 'Agency', email, message: 'Project enquiry' }),
});

test('forwards a business enquiry and reports delivery', async () => {
  const original = globalThis.fetch;
  let forwarded;
  globalThis.fetch = async (_url, options) => {
    forwarded = Object.fromEntries(options.body);
    return Response.json({ state: 'sent' });
  };
  try {
    const response = await worker.fetch(request(), {});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { state: 'sent' });
    assert.equal(forwarded.email, 'hello@agency.example');
  } finally { globalThis.fetch = original; }
});

test('reports an unavailable deployment without claiming delivery', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ state: 'invalid' });
  try {
    const response = await worker.fetch(request(), {});
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { state: 'unavailable' });
  } finally { globalThis.fetch = original; }
});

test('Apps Script sends one enquiry to the owner with the visitor as reply address', async () => {
  const sent = [];
  const context = vm.createContext({
    MailApp: { sendEmail: (email) => sent.push(email) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(await readFile(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8'), context);
  const result = JSON.parse(context.doPost({ parameter: { name: 'Agency', email: 'hello@agency.example', message: 'Project enquiry' } }));
  assert.equal(result.state, 'sent');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'takieddinesiad25@gmail.com');
  assert.equal(sent[0].replyTo, 'hello@agency.example');
});


test('reports an unavailable Apps Script sign-in page without claiming delivery', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('<html>Sign in</html>', {
    headers: { 'Content-Type': 'text/html' },
  });
  try {
    const response = await worker.fetch(request(), {});
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { state: 'unavailable' });
  } finally { globalThis.fetch = original; }
});

test('preserves an unconfirmed state when delivery fails', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('Connection interrupted'); };
  try {
    const response = await worker.fetch(request(), {});
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { state: 'error' });
  } finally { globalThis.fetch = original; }
});
