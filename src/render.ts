import { approvedWork, demo, heroImage, isComparison, type Comparison } from './content/media.ts';
import { approvedMerch, exampleMerch, merchPurchase } from './content/merch.ts';
import { privacy, terms } from './content/policies.ts';
import { projectBrief as brief } from './content/project-brief.ts';
import { services } from './content/services.ts';
import { copy, studio } from './content/studio.ts';
import { assetUrl, escapeHtml as e, featured, hasWorkPage, pageUrl, titles, type Route, type SiteContext } from './site.ts';

const bat = '<svg aria-hidden="true" viewBox="5 18 54 29" fill="currentColor"><path d="M5 18 17 22 26 27 28 19 31 24h2l3-5 2 8 9-5 12-4-6 12 2 8-9-3-5 2-4 7-3-2-2 5-2-5-3 2-4-7-5-2-9 3 2-8z"/></svg>';
const arrow = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.5 10h12m-5-5 5 5-5 5"/></svg>';
const down = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 3.5v12m-5-5 5 5 5-5"/></svg>';

function button(label: string, url: string, kind = 'primary') {
  return `<a class="button button--${kind}" href="${e(url)}">${e(label)}${arrow}</a>`;
}

function socialLinks(route: Route, context: SiteContext) {
  if (!studio.social.length) return '';
  const labels = {
    instagram: `${studio.name} on Instagram`,
    telegram: `Message ${studio.name} on Telegram`,
  };
  return `<div class="social-links" role="group" aria-label="Social links">
    ${studio.social.map(({ platform, url }) => `<a class="social-link" href="${e(url)}" aria-label="${e(labels[platform])}"><img src="${assetUrl(`icons/${platform}.svg`, route, context)}" alt="" width="20" height="20"></a>`).join('')}
  </div>`;
}

function header(route: Route, context: SiteContext) {
  const link = (to: Route) => pageUrl(to, route, context);
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="frame header-inner">
      <a class="brand" href="${link('')}" aria-label="${e(studio.name)}, home">${bat}<span>${e(studio.name)}</span></a>
      <nav aria-label="Main navigation">
        <a href="${link('services')}"${route === 'services' ? ' aria-current="page"' : ''}>Services</a>
        <a href="${link('merch')}"${route === 'merch' ? ' aria-current="page"' : ''}>Merch</a>
        ${hasWorkPage ? `<a href="${link('work')}"${route === 'work' ? ' aria-current="page"' : ''}>Work</a>` : ''}
        <a class="button button--outline header-cta" href="${link('start')}"${route === 'start' ? ' aria-current="page"' : ''}>Start a project ${arrow}</a>
      </nav>
    </div>
  </header>`;
}

function footer(route: Route, context: SiteContext) {
  const link = (to: Route) => pageUrl(to, route, context);
  return `<footer class="site-footer">
    <div class="frame footer-inner">
      <div>
        <a class="brand" href="${link('')}" aria-label="${e(studio.name)}, home">${bat}<span>${e(studio.name)}</span></a>
        <p>Independent mixing &amp; mastering</p>
      </div>
      <nav aria-label="Footer navigation">
        ${studio.email ? `<a href="mailto:${e(studio.email)}">${e(studio.email)}</a>` : ''}
        ${socialLinks(route, context)}
        <a href="${link('privacy')}">Privacy</a>
        <a href="${link('terms')}">Service terms</a>
      </nav>
    </div>
  </footer>`;
}

function intro(title: string, description: string, label?: string) {
  return `<div class="sub-intro">
    ${label ? `<p class="eyebrow"><span></span>${e(label)}</p>` : ''}
    <h1>${e(title)}</h1>
    <p class="intro-copy">${e(description)}</p>
  </div>`;
}

function player(sample: Comparison, route: Route, context: SiteContext) {
  const id = e(sample.id);
  const length = `${Math.floor(sample.seconds / 60)}:${String(Math.floor(sample.seconds % 60)).padStart(2, '0')}`;
  const wave = sample.peaks.map((value, index) => {
    const x = (index + .5) * 640 / sample.peaks.length;
    return `M${x.toFixed(2)} ${(40 - value * .39).toFixed(2)}v${(value * .78).toFixed(2)}`;
  }).join('');
  const before = assetUrl(sample.before, route, context);
  const after = assetUrl(sample.after, route, context);
  return `<article class="comparison" data-player data-before="${before}" data-after="${after}" data-duration="${sample.seconds}">
    <div class="comparison-top">
      <div><h3>${e(sample.title)}</h3><p>${e(sample.description)}</p></div>
      <div class="versions" role="group" aria-label="Comparison version" data-player-control hidden>
        <button type="button" data-version="before" aria-pressed="true">Before</button>
        <button type="button" data-version="after" aria-pressed="false">After</button>
      </div>
    </div>
    <div class="timeline" data-player-control hidden>
      <button class="play" type="button" data-play aria-label="Play ${e(sample.title)}">
        <svg class="play-icon" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.5 19 12 8 18.5Z"/></svg>
        <svg class="pause-icon" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5h3v14H8zm5 0h3v14h-3z"/></svg>
      </button>
      <div class="scrubber">
        <svg class="wave" viewBox="0 0 640 80" preserveAspectRatio="none" aria-hidden="true"><path d="${wave}"/></svg>
        <input aria-label="Playback position for ${e(sample.title)}" aria-valuetext="0:00 of ${length}" type="range" min="0" max="${sample.seconds}" value="0" step="0.1">
      </div>
      <span class="audio-time"><span data-time>0:00</span><span aria-hidden="true"> / </span><span data-total>${length}</span></span>
    </div>
    <audio preload="none" aria-labelledby="${id}-label"></audio>
    <span id="${id}-label" class="visually-hidden">${e(sample.title)}</span>
    <p class="player-error" role="status" data-player-error hidden></p>
    <noscript><p class="audio-links"><a href="${before}">Listen to Before</a> <a href="${after}">Listen to After</a></p></noscript>
  </article>`;
}

const startHref = (from: Route, context: SiteContext, service?: string) =>
  `${pageUrl('start', from, context)}${service ? `?service=${encodeURIComponent(service)}` : ''}`;

function home(context: SiteContext) {
  const example = featured ?? (context.preview ? demo : undefined);
  const start = startHref('', context);
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-media">
      <img src="${assetUrl(heroImage.large, '', context)}" srcset="${assetUrl(heroImage.small, '', context)} 720w, ${assetUrl(heroImage.large, '', context)} 1440w" sizes="(max-width: 720px) 100vw, 69vw" width="1440" height="960" alt="" fetchpriority="high">
    </div>
    <div class="frame hero-inner">
      <div class="hero-copy">
        <p class="eyebrow"><span></span>Independent audio studio</p>
        <h1 id="hero-title">${studio.wordmark.map(word => `<span>${e(word)}</span>`).join(' ')}</h1>
        <p class="hero-line">${copy.line.map(line => `<span>${e(line)}</span>`).join(' ')}</p>
        <p class="hero-genre">${e(copy.hero)}</p>
        <div class="hero-actions">${button('Start a project', start)}
          ${example ? `<a class="text-link" href="#listen">Hear the difference ${down}</a>` : ''}
        </div>
      </div>
      <span class="hero-mark" aria-hidden="true">${bat}</span>
    </div>
  </section>
  ${example ? `<section class="section listen" id="listen" aria-labelledby="listen-title">
    <div class="frame split">
      <div class="section-intro">
        <p class="eyebrow"><span></span>Before / After</p>
        <h2 id="listen-title">Hear the<br class="desktop-break"> difference.</h2>
        <p>Switch between versions at the same point in the track.</p>
      </div>
      ${player(example, '', context)}
    </div>
  </section>` : ''}
  <section class="section" aria-labelledby="services-title">
    <div class="frame split">
      <div class="section-intro"><h2 id="services-title">Services</h2>
        <p>For singles, EPs, and albums.</p>
        <a class="text-link" href="${pageUrl('services', '', context)}">See service details ${arrow}</a>
      </div>
      <ul class="service-list">${services.map(service => `<li>
        <a class="service-row-link" href="${pageUrl('services', '', context)}#${e(service.id)}">
          <div><h3>${e(service.name)}</h3><p>${e(service.summary)}</p></div>${service.creativePrompt ? '' : arrow}
        </a>
        ${service.creativePrompt ? button('Request a quote', startHref('', context, service.id), 'outline') : ''}
      </li>`).join('')}</ul>
    </div>
  </section>
  <section class="section process" aria-labelledby="process-title">
    <div class="frame">
      <h2 id="process-title">How it works</h2>
      <ol class="steps">${copy.process.map(step => `<li><h3>${e(step.title)}</h3><p>${e(step.body)}</p></li>`).join('')}</ol>
    </div>
  </section>
  <section class="section" aria-labelledby="faq-title">
    <div class="frame split">
      <div class="section-intro"><h2 id="faq-title">FAQ</h2></div>
      <div class="questions">${copy.faq.map(item => `<details><summary>${e(item.question)}</summary><p>${e(item.answer)}</p></details>`).join('')}</div>
    </div>
  </section>
  <section class="section closing" aria-labelledby="contact-title">
    <div class="frame closing-inner"><div><h2 id="contact-title">Have a track in mind?</h2><p>Tell us what you’re working on.</p></div>
      <div class="closing-actions">${button('Start a project', start)}${socialLinks('', context)}</div>
    </div>
  </section>`;
}

function servicePage(context: SiteContext) {
  return `<div class="frame subpage service-page">
    ${intro('Services', 'Choose what your release needs. We’ll confirm the scope, schedule, and quote after reviewing your brief.')}
    <nav class="service-index" aria-label="Services on this page">${services.map(service => `<a class="text-link" href="#${e(service.id)}">${e(service.name)} ${down}</a>`).join('')}</nav>
    ${services.map(service => {
      const { price, turnaround, revisions, trackLimit } = service.quote;
      const details = [
        price && new Intl.NumberFormat('en', { style: 'currency', currency: price.currency, currencyDisplay: 'code' }).format(price.amount),
        turnaround,
        revisions,
        trackLimit !== undefined && trackLimit + ' tracks maximum',
      ].filter(Boolean);
      return `<section class="service-detail split" id="${e(service.id)}" aria-labelledby="${e(service.id)}-title">
        <div class="section-intro"><h2 id="${e(service.id)}-title">${e(service.name)}</h2>
          <p>${e(service.summary)}</p>
          ${details.length ? `<ul class="quote-details">${details.map(item => `<li>${e(String(item))}</li>`).join('')}</ul>` : ''}
          ${button('Request a quote', startHref('services', context, service.id), 'outline')}
        </div>
        <div class="deliverables"><div><h3>What to send</h3><p>${e(service.submit)}</p></div><div><h3>What you receive</h3><p>${e(service.delivery)}</p></div></div>
      </section>`;
    }).join('')}
  </div>`;
}

function projectPage(context: SiteContext) {
  const telegram = studio.social.find(({ platform }) => platform === 'telegram');
  return `<div class="frame subpage project-page">
    ${intro('Start a project', 'Share a short brief so we can understand what you need and put together a quote.')}
    <div class="project-grid">
      <form name="project-brief" id="project-brief" method="post" accept-charset="UTF-8"${context.forms ? ' data-netlify="true" netlify-honeypot="bot-field"' : ' data-preview'} aria-describedby="form-note">
        <input type="hidden" name="form-name" value="project-brief">
        <div hidden><label>Leave this field blank <input name="bot-field" type="text" tabindex="-1" autocomplete="off"></label></div>
        <p id="form-note">
          <span data-inquiries-available${context.forms ? '' : ' hidden'}>Fields marked optional can be left blank.</span>
          <span data-inquiries-unavailable${context.forms ? ' hidden' : ''}>Online inquiries are currently unavailable.${telegram ? ` <a href="${e(telegram.url)}">Message us on Telegram</a>` : ''}</span>
        </p>
        <div class="field-pair">
          <label>${e(brief.name.label)}<input name="name" type="text" autocomplete="name" required maxlength="${brief.name.maxLength}"></label>
          <label>${e(brief.email.label)}<input name="email" type="email" autocomplete="email" required maxlength="${brief.email.maxLength}"></label>
        </div>
        <label>${e(brief.service.label)}<select required name="service">
          <option value="">Choose a service</option>
          ${services.map(service => `<option value="${e(service.id)}"${service.creativePrompt ? ` data-creative-prompt="${e(service.creativePrompt)}"` : ''}>${e(service.name)}</option>`).join('')}
        </select></label>
        <div class="field-pair">
          <label>${e(brief.trackCount.label)} <small>Optional</small><input name="track-count" type="number" min="${brief.trackCount.min}" max="${brief.trackCount.max}" step="1" inputmode="numeric"></label>
          <label>${e(brief.targetDate.label)} <small>Optional</small><input name="target-date" type="date" max="${brief.targetDate.max}"></label>
        </div>
        <div>
          <label for="project-notes">${e(brief.notes.label)}</label>
          <textarea id="project-notes" name="notes" required maxlength="${brief.notes.maxLength}" rows="5" aria-describedby="creative-notes-prompt notes-help"></textarea>
          <small id="creative-notes-prompt" class="help" aria-live="polite"></small>
          <small id="notes-help" class="help">${e(brief.notes.hint)} ${brief.notes.maxLength.toLocaleString('en-US')} characters max.</small>
        </div>
        <label>${e(brief.reference.label)} <small>Optional</small>
          <input name="reference" type="url" inputmode="url" placeholder="https://" maxlength="${brief.reference.maxLength}" pattern="https?://.+" aria-describedby="reference-help">
          <small id="reference-help" class="help">${e(brief.reference.hint)}</small>
        </label>
        <div class="field-pair">
          <label>Preferred contact channel <small>Optional</small><select name="contact-channel"><option value="">Email</option><option>Telegram</option><option>Instagram</option><option>Other</option></select></label>
          <label>Contact handle <small>Optional</small><input name="contact-handle" type="text" maxlength="100" placeholder="@handle"></label>
        </div>
        <p class="form-privacy">We use your brief to review the project and reply by email. <a href="${pageUrl('privacy', 'start', context)}">Privacy details</a></p>
        <div class="form-action">
          <button class="button button--primary" type="submit"${context.forms ? '' : ' disabled'}>Send project request ${arrow}</button>
        </div>
        <p class="form-feedback" role="status" data-form-status tabindex="-1" hidden></p>
      </form>
      <aside class="project-next" aria-labelledby="next-title">
        <h2 id="next-title">What happens next</h2>
        <ol>
          <li>We read your brief and reply by email with any questions.</li>
          <li>We agree on scope, deliverables, revisions, timing, and price before sending a Stripe-hosted invoice.</li>
          <li>After payment is confirmed, we send a private link for your files.</li>
        </ol>
        <p>Sending a brief is an inquiry. Payment and a start date are confirmed separately.</p>
      </aside>
    </div>
  </div>`;
}

function merchPage(context: SiteContext) {
  const products = context.preview && !approvedMerch.length ? exampleMerch : approvedMerch;
  const checkoutMode = context.preview ? (context.merchTestCheckout ? 'test' : undefined) : 'live';
  return `<div class="frame subpage merch-page">
    <div class="sub-intro"><h1>Merch</h1>${approvedMerch.length ? '' : '<p class="intro-copy">First drop coming soon</p>'}</div>
    ${products.length ? `<div class="merch-grid">${products.map(product => {
      const { photo, availableSizes, estimatedShipping } = product;
      const src = assetUrl(photo.src, 'merch', context);
      const purchase = checkoutMode ? merchPurchase(product, checkoutMode) : undefined;
      const sandbox = checkoutMode === 'test' ? '<span class="merch-sandbox">Stripe sandbox</span>' : '';
      return `<article class="merch-item" id="${e(product.id)}">
        <img class="merch-photo" src="${src}"${photo.small ? ` srcset="${assetUrl(photo.small.src, 'merch', context)} ${photo.small.width}w, ${src} ${photo.width}w" sizes="(max-width: 680px) 88vw, (max-width: 1220px) 44vw, 540px"` : ''} width="${photo.width}" height="${photo.height}" alt="${e(photo.alt)}" decoding="async">
        <div class="merch-item-heading"><h2>${e(product.name)}</h2></div>
        <p>${e(product.description)}</p>
        ${availableSizes.length || estimatedShipping ? `<dl class="merch-info">
          ${availableSizes.length ? `<div><dt>Sizes</dt><dd>${e(availableSizes.join(', '))}</dd></div>` : ''}
          ${estimatedShipping ? `<div><dt>Estimated shipping</dt><dd>${e(estimatedShipping)}</dd></div>` : ''}
        </dl>` : ''}
        ${product.sizeGuide ? `<details class="merch-size-guide"><summary>Size guide</summary><p>${e(product.sizeGuide)}</p></details>` : ''}
        ${!purchase ? '<div class="merch-buy"><p class="merch-availability">Coming soon</p></div>' : purchase.sizes ? `<div class="merch-buy" data-merch-purchase data-product-name="${e(product.name)}">
          <div class="merch-buy-heading"><p class="merch-price">${e(purchase.price)}</p>${sandbox}</div>
          <div class="merch-buy-actions">
            <label for="size-${e(product.id)}">Size</label>
            <select id="size-${e(product.id)}" data-merch-size disabled>
              ${purchase.sizes.map(({ size, url }) => `<option value="${e(size)}"${url ? ` data-checkout="${e(url)}"` : ''}${size === purchase.first.size ? ' selected' : ''}>${e(size)}${url ? '' : ' — Coming soon'}</option>`).join('')}
            </select>
            <a class="button button--primary" data-merch-buy href="${e(purchase.first.url)}" aria-label="${e(`Buy ${product.name}, size ${purchase.first.size}`)}">Buy${arrow}</a>
            <p class="merch-availability" data-merch-status role="status" hidden>Coming soon</p>
          </div>
          ${purchase.sizes.some(size => !size.url) ? `<p class="merch-availability">Coming soon in ${e(purchase.sizes.filter(size => !size.url).map(({ size }) => size).join(', '))}.</p>` : ''}
          <noscript>${purchase.sizes.filter(({ size, url }) => url && size !== purchase.first.size).map(({ size, url }) => `<a class="button button--outline" href="${e(url ?? '')}">Buy ${e(size)}</a>`).join('')}</noscript>
        </div>` : `<div class="merch-buy">
          <div class="merch-buy-heading"><p class="merch-price">${e(purchase.price)}</p>${sandbox}</div>
          ${button('Buy', purchase.item)}
        </div>`}
      </article>`;
    }).join('')}</div>` : ''}
  </div>`;
}

function workPage(context: SiteContext) {
  return `<div class="frame subpage work-page">
    ${intro('Selected work', 'Approved releases and before-and-after excerpts.')}
    <div class="work-list">${approvedWork.map(work => isComparison(work) ? player(work, 'work', context) : `<article class="release">
      <img src="${assetUrl(work.artwork, 'work', context)}" alt="${e(work.artworkAlt)}" loading="lazy"><div><h2>${e(work.title)}</h2><p>${e(work.description)}</p></div>
    </article>`).join('')}</div>
  </div>`;
}

function policyPage(route: 'privacy' | 'terms') {
  const entries = route === 'privacy' ? privacy : terms;
  const description = route === 'privacy' ? 'How we handle inquiries, payment information, and project files.' : 'How we agree on scope, payment, and delivery.';
  return `<div class="frame subpage policy-page">
    ${intro(titles[route], description)}
    ${entries.filter(item => item.body.trim()).map(item => `<section><h2>${e(item.title)}</h2><p>${e(item.body)}</p></section>`).join('')}
    ${studio.email ? `<p><a href="mailto:${e(studio.email)}">${e(studio.email)}</a></p>` : ''}
  </div>`;
}

export function renderHead(route: Route, context: SiteContext) {
  const title = e(route ? `${titles[route]} | ${studio.name}` : `${studio.name} | Mixing & Mastering`);
  const description = e(copy.description);
  return `<meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${description}">
    <meta name="theme-color" content="#0B090F">
    <meta name="studio-page" content="${e(studio.name)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${e(studio.name)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    ${context.preview ? '<meta name="robots" content="noindex, nofollow">' : ''}
    <title>${title}</title>
    <link rel="icon" href="${assetUrl('favicon.svg', route, context)}" type="image/svg+xml">
    <link rel="stylesheet" href="${assetUrl('studio.css', route, context)}">`;
}

export function renderBody(route: Route, context: SiteContext) {
  const pages = {
    '': () => home(context),
    services: () => servicePage(context),
    merch: () => merchPage(context),
    start: () => projectPage(context),
    work: () => workPage(context),
    privacy: () => policyPage('privacy'),
    terms: () => policyPage('terms'),
  };
  const playerNeeded = route === 'work' ? approvedWork.some(isComparison) : route === '' && (featured || context.preview);
  return `${header(route, context)}
    <main id="main" tabindex="-1">${pages[route]()}</main>
    ${footer(route, context)}
    ${playerNeeded ? `<script src="${assetUrl('scripts/player.js', route, context)}" defer></script>` : ''}
    ${route === 'merch' ? `<script src="${assetUrl('scripts/merch.js', route, context)}" defer></script>` : ''}
    ${route === 'start' ? `<script src="${assetUrl('scripts/project.js', route, context)}" defer></script>` : ''}`;
}
