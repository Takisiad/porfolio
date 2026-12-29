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

test('Apps Script delivers the enquiry and acknowledges the visitor', async () => {
  const sent = [];
  const context = vm.createContext({
    Utilities: { base64Decode: (value) => Buffer.from(value, 'base64'), newBlob: (bytes, type, name) => ({ bytes, type, name }) },
    MailApp: { sendEmail: (email) => sent.push(email) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(await readFile(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8'), context);
  const result = JSON.parse(context.doPost({ parameter: { name: 'Agency', email: 'hello@agency.example', message: 'Project enquiry' } }));
  assert.equal(result.state, 'sent');
  assert.equal(result.acknowledged, true);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, 'takieddinesiad25@gmail.com');
  assert.equal(sent[0].replyTo, 'hello@agency.example');
  assert.equal(sent[1].to, 'hello@agency.example');
  assert.equal(sent[1].replyTo, 'takieddinesiad25@gmail.com');
  assert.match(sent[1].body, /Hi Agency/);
  assert.match(sent[0].htmlBody, /New portfolio enquiry/);
  assert.match(sent[1].htmlBody, /Message received/);
  assert.match(sent[1].htmlBody, /T<span style="color:#e85b27;">\/<\/span>ENGINEER/);
  assert.equal(sent[1].inlineImages, undefined);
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


test('does not repeat an enquiry when the acknowledgement fails', async () => {
  const sent = [];
  const context = vm.createContext({
    Utilities: { base64Decode: (value) => Buffer.from(value, 'base64'), newBlob: (bytes, type, name) => ({ bytes, type, name }) },
    MailApp: { sendEmail: (email) => {
      if (sent.length) throw new Error('Acknowledgement unavailable');
      sent.push(email);
    } },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(await readFile(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8'), context);
  const result = JSON.parse(context.doPost({ parameter: { name: 'Agency', email: 'hello@agency.example', message: 'Project enquiry' } }));
  assert.equal(result.state, 'sent');
  assert.equal(result.acknowledged, false);
  assert.equal(sent.length, 1);
});


test('renders visitor details as text in the email design', async () => {
  const sent = [];
  const context = vm.createContext({
    Utilities: { base64Decode: (value) => Buffer.from(value, 'base64'), newBlob: (bytes) => bytes },
    MailApp: { sendEmail: (email) => sent.push(email) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(await readFile(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8'), context);
  context.doPost({ parameter: { name: 'A & B', email: 'hello@agency.example', message: '<project>\nNext line' } });
  assert.match(sent[0].htmlBody, /&lt;project&gt;<br>Next line/);
  assert.match(sent[1].htmlBody, /Hi A &amp; B/);
});
