import assert from 'node:assert/strict';
import test from 'node:test';
import { services } from '../src/content/services.ts';
import { studio } from '../src/content/studio.ts';
import { createInquiryBot, telegramClient } from './telegram-bot.mjs';

const artist = 101;
const owner = 500;
const privateChat = id => ({ id, type: 'private' });

function harness() {
  const calls = [];
  const mock = { owner: privateChat(owner), failDelivery: false, username: undefined };
  const handle = createInquiryBot(async (method, data) => {
    calls.push({ method, data });
    if (method === 'getChat') {
      return data.chat_id === owner ? mock.owner : { ...privateChat(data.chat_id), username: mock.username };
    }
    if (method === 'sendMessage' && data.chat_id === owner && mock.failDelivery) throw new Error('Simulated refusal');
    return true;
  }, owner);
  const messages = id => calls.filter(({ method, data }) => method === 'sendMessage' && data.chat_id === id).map(({ data }) => data);
  const last = (id = artist) => messages(id).at(-1);
  const button = (label, id = artist) => last(id).reply_markup.inline_keyboard.flat().find(candidate => candidate.text === label);

  function message(text, { id = artist, username = 'StudioArtist', type = 'private' } = {}) {
    return handle({ message: { chat: { id, type }, from: { id, username }, text } });
  }
  function callback(data, { id = artist, username = 'StudioArtist' } = {}) {
    return handle({ callback_query: { message: { chat: privateChat(id) }, from: { id, username }, id: 'test-callback', data } });
  }
  const click = (label, options) => callback(button(label, options?.id).callback_data, options);

  async function start(options) {
    await message('/start', options);
    await click('Start a project', options);
  }
  async function finish(options) {
    await start(options);
    await message('Example Artist', options);
    await message('artist@example.com', options);
    await click('Cover Artwork', options);
    await click('Skip', options);
    await click('Skip', options);
    await message('A cover with a blue sky.', options);
    await click('Skip', options);
  }
  return { calls, mock, handle, last, messages, button, message, callback, click, start, finish };
}

test('menu uses website settings and /myid only answers in private chats', async () => {
  const h = harness();
  await h.message('/myid', { type: 'group' });
  assert.equal(h.calls.length, 0);
  await h.message('/myid');
  assert.equal(h.last().text, `Your private chat ID is ${artist}.`);
  await h.message('/start');
  assert.deepEqual(h.last().reply_markup.inline_keyboard.flat().map(button => button.text), ['Start a project', 'Website', 'Instagram']);
  assert.equal(h.button('Website').url, 'https://yessirskistudios.com/');
  assert.equal(h.button('Instagram').url, studio.social.find(link => link.platform === 'instagram').url);
});

test('complete inquiry sends one notification before the artist receives confirmation', async () => {
  const h = harness();
  await h.start();
  await h.message('Example Artist');
  await h.message('artist@example.com');
  assert.deepEqual(h.last().reply_markup.inline_keyboard.flat().map(button => button.text), services.map(service => service.name));
  assert.ok(h.last().reply_markup.inline_keyboard.flat().every(button => Buffer.byteLength(button.callback_data) <= 64));
  await h.click('Custom Beat Production');
  await h.message('3');
  await h.message('2028-02-29');
  assert.ok(h.last().text.includes(services.find(service => service.id === 'custom-beat-production').creativePrompt));
  await h.message('A new instrumental.');
  await h.message('https://example.com/reference');
  assert.match(h.last().text, /Review your inquiry/);
  assert.deepEqual(h.messages(owner), []);

  const submit = h.button('Submit').callback_data;
  await h.callback(submit);
  const notifications = h.messages(owner);
  assert.equal(notifications.length, 1);
  for (const text of ['Example Artist', 'artist@example.com', 'Custom Beat Production', 'Track count: 3', '2028-02-29', 'A new instrumental.', 'https://example.com/reference', 'Preferred contact channel: Telegram', '@StudioArtist']) {
    assert.ok(notifications[0].text.includes(text));
  }
  assert.deepEqual(notifications[0].reply_markup.inline_keyboard, [[{ text: 'Message artist', url: 'https://t.me/StudioArtist' }]]);
  assert.equal(notifications[0].parse_mode, undefined);
  assert.match(h.last().text, /Project request received/);
  const deliveryIndex = h.calls.findIndex(call => call.data === notifications[0]);
  const receiptIndex = h.calls.findIndex(call => call.data.text?.startsWith('Project request received'));
  assert.ok(deliveryIndex < receiptIndex);
  await h.callback(submit);
  assert.equal(h.messages(owner).length, 1);
});

test('missing public username keeps the draft until a fresh username is found', async () => {
  const h = harness();
  const options = { username: null };
  await h.finish(options);
  assert.match(h.last().text, /Add a public @username/);
  assert.equal(h.button('Use the website brief').url, 'https://yessirskistudios.com/start/');
  assert.equal(h.button('Submit'), undefined);
  await h.click("I've added a username", options);
  assert.match(h.last().text, /Your draft is still here/);
  assert.deepEqual(h.messages(owner), []);

  h.mock.username = 'NewUsername';
  await h.click("I've added a username", options);
  assert.match(h.last().text, /A cover with a blue sky\./);
  assert.match(h.last().text, /Reference track link: Not provided/);
  assert.match(h.last().text, /@NewUsername/);
  await h.click('Submit', options);
  assert.match(h.last().text, /Project request received/);
  assert.equal(h.messages(owner)[0].reply_markup.inline_keyboard[0][0].url, 'https://t.me/NewUsername');
});

test('cancellation discards only the current chat and invalidates its old buttons', async () => {
  const h = harness();
  await h.start();
  await h.message('First Artist');
  await h.message('one@example.com');
  const obsolete = h.button('Mastering').callback_data;
  await h.start({ id: 202 });
  await h.message('Second Artist', { id: 202 });
  await h.message('/cancel');
  assert.match(h.last().text, /Draft discarded/);
  await h.start();
  await h.callback(obsolete);
  assert.match(h.last().text, /no longer active/);
  await h.message('New Artist');
  assert.match(h.last().text, /email address/);
  await h.message('two@example.com', { id: 202 });
  assert.match(h.last(202).text, /Which service/);
});

test('owner rejection keeps the draft and prevents a premature receipt', async () => {
  const h = harness();
  await h.finish();
  h.mock.failDelivery = true;
  await h.click('Submit');
  assert.match(h.last().text, /Your draft is still here/);
  assert.equal(h.messages(artist).filter(message => message.text.includes('Project request received')).length, 0);
  h.mock.failDelivery = false;
  await h.click('Submit');
  assert.match(h.last().text, /Project request received/);
  assert.equal(h.messages(owner).length, 2);
  assert.deepEqual(h.messages(owner)[0], h.messages(owner)[1]);
});

test('submission cannot send inquiries to a group', async () => {
  const h = harness();
  h.mock.owner = { id: owner, type: 'group' };
  await h.finish();
  await h.click('Submit');
  assert.match(h.last().text, /couldn’t confirm delivery/);
  assert.deepEqual(h.messages(owner), []);
});

test('attachments, unknown selections and invalid field values do not advance the draft', async () => {
  const h = harness();
  await h.start();
  await h.handle({ message: { chat: privateChat(artist), from: { id: artist }, document: { file_id: 'test-file' } } });
  assert.match(h.last().text, /accepts text only/);
  await h.message('A'.repeat(101));
  assert.match(h.last().text, /up to 100 characters/);
  await h.message('Example Artist');
  await h.message('email@example..com');
  assert.match(h.last().text, /valid email address/);
  await h.message('email@example.com');
  await h.callback(h.button('Mastering').callback_data.replace('mastering', 'unknown'));
  await h.click('Mastering');
  await h.message('201');
  assert.match(h.last().text, /1 to 200/);
  await h.message('1');
  await h.message('2027-02-29');
  assert.match(h.last().text, /valid date/);
  await h.message('2027-03-01');
  await h.message('N'.repeat(2001));
  assert.match(h.last().text, /2,000 characters/);
  await h.message('Please master this single.');
  await h.message('ftp://example.com/song');
  assert.match(h.last().text, /valid public link/);
  await h.message('https://example.com/song');
  assert.match(h.last().text, /Review your inquiry/);
});

test('the Telegram client requires an API-level acknowledgement', async () => {
  const client = telegramClient('123:test_token', new AbortController().signal, async (url, options) => {
    assert.equal(url, 'https://api.telegram.org/bot123:test_token/sendMessage');
    assert.equal(options.method, 'POST');
    return Response.json({ ok: false, error_code: 429, parameters: { retry_after: 2 } });
  });
  await assert.rejects(client('sendMessage', { chat_id: owner, text: 'A fixture' }), { status: 429, retryAfter: 2 });
});
