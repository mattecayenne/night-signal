import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { projectBrief as brief } from '../src/content/project-brief.ts';
import { services } from '../src/content/services.ts';
import { studio } from '../src/content/studio.ts';

const website = 'https://yessirskistudios.com/';
const websiteBrief = new URL('start/', website).href;
const instagram = studio.social.find(({ platform }) => platform === 'instagram')?.url;
const servicesById = new Map(services.map(service => [service.id, service]));
// The same address syntax as the website's single-address email input.
const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

const questions = [
  {
    key: 'name',
    prompt: 'What name or artist name should we use?',
    invalid: `Enter a name of up to ${brief.name.maxLength} characters.`,
    validate: value => value.length <= brief.name.maxLength,
  },
  {
    key: 'email',
    prompt: 'What is your email address? We’ll use Telegram to contact you about this request.',
    invalid: 'Enter a valid email address.',
    validate: value => value.length <= brief.email.maxLength && emailPattern.test(value),
  },
  { key: 'service', prompt: 'Which service do you need?' },
  {
    key: 'trackCount',
    prompt: 'How many tracks are in the project?',
    optional: true,
    invalid: `Enter a whole number from ${brief.trackCount.min} to ${brief.trackCount.max}, or tap Skip.`,
    validate: value => /^\d+$/.test(value) && Number(value) >= brief.trackCount.min && Number(value) <= brief.trackCount.max,
  },
  {
    key: 'targetDate',
    prompt: 'Do you have a target date? Use YYYY-MM-DD.',
    optional: true,
    invalid: 'Enter a valid date in YYYY-MM-DD format, or tap Skip.',
    validate(value) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value <= '0000-12-31' || value > brief.targetDate.max) return false;
      const date = new Date(`${value}T00:00:00Z`);
      return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
    },
  },
  {
    key: 'notes',
    prompt: `What would you like us to know about the project?\n\n${brief.notes.hint}`,
    invalid: `Keep your notes to ${brief.notes.maxLength.toLocaleString('en-US')} characters.`,
    validate: value => value.length <= brief.notes.maxLength,
  },
  {
    key: 'reference',
    prompt: `Do you have a reference link? ${brief.reference.hint}`,
    optional: true,
    invalid: 'Send a valid public link beginning with https:// or http://, or tap Skip.',
    validate(value) {
      if (value.length > brief.reference.maxLength || !/^https?:\/\/\S+$/.test(value)) return false;
      try {
        return Boolean(new URL(value).hostname);
      } catch {
        return false;
      }
    },
  },
];

function publicUsername(profile) {
  return typeof profile?.username === 'string' && /^[A-Za-z0-9_]{1,32}$/.test(profile.username)
    ? profile.username
    : undefined;
}

function briefSummary(answers, username) {
  return [
    `${brief.name.label}: ${answers.name}`,
    `${brief.email.label}: ${answers.email}`,
    `${brief.service.label}: ${servicesById.get(answers.service).name}`,
    `${brief.trackCount.label}: ${answers.trackCount ?? 'Not provided'}`,
    `${brief.targetDate.label}: ${answers.targetDate ?? 'Not provided'}`,
    `${brief.notes.label}\n${answers.notes}`,
    `${brief.reference.label}: ${answers.reference ?? 'Not provided'}`,
    'Preferred contact channel: Telegram',
    `Contact handle: @${username}`,
  ].join('\n');
}

export function createInquiryBot(telegram, adminChatId) {
  if (!instagram) throw new Error('Configure the studio Instagram URL.');
  const drafts = new Map();
  const send = (chatId, text, buttons = []) => telegram('sendMessage', {
    chat_id: chatId,
    text,
    link_preview_options: { is_disabled: true },
    ...(buttons.length ? { reply_markup: { inline_keyboard: buttons } } : {}),
  });
  const actionPrefix = draft => `brief:${draft.id}:${draft.step}:`;
  const actionButton = (draft, text, action) => ({ text, callback_data: actionPrefix(draft) + action });

  function askForUsername(chatId, draft, text = 'Add a public @username in Telegram Settings so the studio can reply. Your draft is still here.') {
    return send(chatId, text, [
      [actionButton(draft, "I've added a username", 'check-username')],
      [{ text: 'Use the website brief', url: websiteBrief }],
    ]);
  }

  function showStep(chatId, draft, username) {
    const question = questions[draft.step];
    if (!question) {
      if (!username) return askForUsername(chatId, draft);
      return send(chatId, `Review your inquiry. Submit to send these details to the studio privately.\n\n${briefSummary(draft.answers, username)}`, [
        [actionButton(draft, 'Submit', 'submit')],
      ]);
    }

    if (question.key === 'service') {
      return send(chatId, question.prompt, services.map(service => [actionButton(draft, service.name, `service:${service.id}`)]));
    }

    const hint = question.key === 'notes' ? servicesById.get(draft.answers.service)?.creativePrompt : undefined;
    const buttons = question.optional ? [[actionButton(draft, 'Skip', 'skip')]] : [];
    return send(chatId, hint ? `${question.prompt}\n\n${hint}` : question.prompt, buttons);
  }

  function advance(chatId, draft, username, answer) {
    draft.answers[questions[draft.step].key] = answer;
    draft.step++;
    return showStep(chatId, draft, username);
  }

  async function lookupUsername(chatId) {
    const profile = await telegram('getChat', { chat_id: chatId });
    return profile.type === 'private' && profile.id === chatId ? publicUsername(profile) : undefined;
  }

  async function submit(chatId, draft, username) {
    if (!username) {
      try {
        username = await lookupUsername(chatId);
      } catch {
        return askForUsername(chatId, draft, 'We couldn’t check your username right now. Your draft is still here. Try again or use the website brief.');
      }
    }
    if (draft.submitting || drafts.get(chatId) !== draft) return;
    if (!username) return askForUsername(chatId, draft);
    draft.submitting = true;
    try {
      if (!adminChatId) throw new Error('Studio chat missing.');
      const owner = await telegram('getChat', { chat_id: adminChatId });
      if (owner.type !== 'private' || owner.id !== adminChatId) throw new Error('Studio chat must be private.');
      await send(adminChatId, `New ${studio.name} project inquiry\n\n${briefSummary(draft.answers, username)}`, [
        [{ text: 'Message artist', url: `https://t.me/${username}` }],
      ]);
    } catch {
      draft.submitting = false;
      return send(chatId, 'We couldn’t confirm delivery to the studio. Your draft is still here. Tap Submit to try again, or use /cancel to discard it.', [
        [actionButton(draft, 'Submit', 'submit')],
      ]);
    }
    drafts.delete(chatId);
    return send(chatId, 'Project request received. The studio will review your brief and reply on Telegram.');
  }

  async function handleCallback(query) {
    try {
      await telegram('answerCallbackQuery', { callback_query_id: query.id });
    } catch {
      // An expired callback acknowledgement does not affect the inquiry.
    }

    const chat = query.message?.chat;
    if (chat?.type !== 'private' || query.from.id !== chat.id) return;
    const chatId = chat.id;
    const username = publicUsername(query.from);
    let draft = drafts.get(chatId);
    if (query.data === 'project:start') {
      if (!draft) {
        draft = { id: randomBytes(6).toString('hex'), step: 0, answers: {} };
        drafts.set(chatId, draft);
      }
      return showStep(chatId, draft, username);
    }

    if (!draft || !query.data?.startsWith(actionPrefix(draft))) {
      return send(chatId, 'That button is no longer active. Use /start to open the menu and resume your project.');
    }
    const action = query.data.slice(actionPrefix(draft).length);
    const question = questions[draft.step];
    if (!question) {
      if (action === 'check-username') {
        let latest;
        try {
          latest = await lookupUsername(chatId);
        } catch {
          return askForUsername(chatId, draft, 'We couldn’t check your username right now. Your draft is still here. Try again or use the website brief.');
        }
        return showStep(chatId, draft, latest);
      }
      if (action === 'submit') return submit(chatId, draft, username);
    } else if (action === 'skip' && question.optional) {
      return advance(chatId, draft, username, undefined);
    } else if (question.key === 'service' && action.startsWith('service:')) {
      const serviceId = action.slice('service:'.length);
      if (servicesById.has(serviceId)) return advance(chatId, draft, username, serviceId);
    }
  }

  async function handleMessage(message) {
    if (message.chat.type !== 'private' || message.from?.id !== message.chat.id) return;
    const chatId = message.chat.id;
    const value = message.text?.trim();
    const command = value?.match(/^\/(start|cancel|myid)(?:@\w+)?(?:\s|$)/i)?.[1].toLowerCase();
    if (command === 'start') {
      return send(chatId, `Welcome to ${studio.name}. Use /cancel at any point to discard a draft.`, [
        [{ text: 'Start a project', callback_data: 'project:start' }],
        [{ text: 'Website', url: website }, { text: 'Instagram', url: instagram }],
      ]);
    }
    if (command === 'myid') return send(chatId, `Your private chat ID is ${chatId}.`);
    if (command === 'cancel') {
      const discarded = drafts.delete(chatId);
      return send(chatId, discarded ? 'Draft discarded. Use /start to begin again.' : 'You have no draft to discard. Use /start to begin.');
    }

    const draft = drafts.get(chatId);
    if (!draft) return send(chatId, 'Use /start to open the studio menu.');
    const username = publicUsername(message.from);
    const question = questions[draft.step];
    if (!value) return send(chatId, 'This brief accepts text only. Use /start and tap Start a project if you need to see the current question again.');
    if (!question || question.key === 'service') return showStep(chatId, draft, username);
    if (!question.validate(value)) return send(chatId, question.invalid);
    return advance(chatId, draft, username, value);
  }

  return update => {
    if (update.callback_query) return handleCallback(update.callback_query);
    if (update.message) return handleMessage(update.message);
  };
}

export function telegramClient(token, shutdown, request = fetch) {
  return async (method, data) => {
    const timeout = method === 'getUpdates' ? 40_000 : 12_000;
    const response = await request(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      redirect: 'error',
      signal: AbortSignal.any([shutdown, AbortSignal.timeout(timeout)]),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.ok !== true) {
      const error = new Error('Telegram rejected the request.');
      error.status = result?.error_code ?? response.status;
      error.retryAfter = result?.parameters?.retry_after;
      throw error;
    }
    return result.result;
  };
}

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatIdSetting = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  const adminChatId = Number(chatIdSetting);
  if (!token || !/^\d+:[A-Za-z0-9_-]+$/.test(token)) {
    console.error('Set TELEGRAM_BOT_TOKEN to your bot token before starting.');
    process.exitCode = 1;
    return;
  }
  if (chatIdSetting && (!/^[1-9]\d*$/.test(chatIdSetting) || !Number.isSafeInteger(adminChatId))) {
    console.error('Set TELEGRAM_ADMIN_CHAT_ID to the private chat ID returned by /myid.');
    process.exitCode = 1;
    return;
  }

  const shutdown = new AbortController();
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => shutdown.abort());
  const telegram = telegramClient(token, shutdown.signal);
  const handleUpdate = createInquiryBot(telegram, adminChatId);
  let offset = 0;
  console.info(chatIdSetting ? 'Telegram inquiry bot is polling.' : 'Telegram setup mode. Send /myid in a private chat and configure the studio chat ID.');

  while (!shutdown.signal.aborted) {
    let updates;
    try {
      updates = await telegram('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] });
    } catch (error) {
      if (shutdown.signal.aborted) break;
      if (error.status === 401 || error.status === 409) {
        console.error(error.status === 401
          ? 'Telegram rejected the bot credentials.'
          : 'Telegram polling conflict. Stop any other poller and check whether a webhook is configured.');
        process.exitCode = 1;
        break;
      }
      console.warn('Telegram polling is unavailable. Retrying.');
      await delay((error.retryAfter ?? 3) * 1000, undefined, { signal: shutdown.signal }).catch(() => {});
      continue;
    }

    for (const update of updates) {
      if (shutdown.signal.aborted) break;
      try {
        await handleUpdate(update);
      } catch {
        if (!shutdown.signal.aborted) console.warn('The bot could not respond to an update.');
      }
      offset = update.update_id + 1;
    }
  }
}

if (import.meta.main) {
  await main().catch(() => {
    console.error('The Telegram inquiry bot stopped unexpectedly.');
    process.exitCode = 1;
  });
}
