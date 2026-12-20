# Yessirski Studios

The Yessirski Studios website uses Astro in static mode, TypeScript, plain CSS, and Netlify Forms. The English-language preview includes an original demo and a brief you can fill in locally.

## Run locally

Use Node.js 26 LTS, as selected in `.nvmrc`.

```sh
nvm use
npm install
npm run check
npm run dev
```

Open the URL printed by Astro. For the static output, run `npm run build` and `npm run preview`. If you need a dependency-free preview, run `npm run preview:files` and open `preview/index.html` in a browser. It uses the same page renderer and assets. Both previews disable sending. The browser receives a form acknowledgement only after a live POST.

`npm install` needs registry access for the first install. Generate and commit the resulting `package-lock.json`, then use `npm ci` for subsequent installs. This workspace could not reach the npm registry or write its Git metadata.

## Telegram inquiry bot on macOS

Use Node 26 from `.nvmrc`. The bot runs as a separate long-polling process. It uses the website’s service choices and creative hints, with Telegram as the reply channel. It keeps drafts in memory per private chat until submission, `/cancel`, or process exit.

1. Put `TELEGRAM_BOT_TOKEN` in a local `.env.telegram` file at the project root. This file is ignored by Git. Restrict its permissions with `chmod 600 .env.telegram`.
2. Start the bot with the command below. From the studio owner’s Telegram account, open the bot in a private chat and send `/start`, then `/myid`.
3. Stop the process with Control-C. Add `TELEGRAM_ADMIN_CHAT_ID` to `.env.telegram` using the ID the bot returned. Start it again with the same command. Run one poller for this bot. If Telegram reports a polling conflict, stop the other poller or check the bot’s webhook configuration. [Telegram Bot API](https://core.telegram.org/bots/api#getupdates)

```sh
nvm use
node --env-file=.env.telegram scripts/telegram-bot.mjs
```

Verify the following with dummy project details. Use separate controlled Telegram accounts for the artist and studio owner so you can verify both sides of the flow.

| Scenario | Expected result |
| --- | --- |
| Complete submission | Send `/start`, choose **Start a project**, and answer the questions. Try **Skip** on an optional question. The selected service’s hint appears with the notes when a hint is configured. Tap **Submit** after reviewing the summary. The owner receives one private message with the complete brief and a **Message artist** link. The artist receives confirmation after Telegram accepts that message. |
| Missing username | Use a controlled artist account without a public username. Complete the brief and check that the bot offers the website brief. Add a username in Telegram Settings, tap **I've added a username**, and verify the existing answers return in the summary. |
| Cancellation | Start a brief, answer a question, then send `/cancel`. Start another brief and verify it begins at the name question. |
| Notification failure | From the controlled owner account, block the bot before the artist taps **Submit**. Verify the artist sees a retry prompt and the draft remains. Unblock the bot, send `/start` from the owner account, and tap **Submit** again from the artist account. Check the owner message and the artist confirmation. |

Owner notifications are retried only when the artist taps **Submit** again. If a request times out after Telegram has delivered it, a manual retry can duplicate the owner message. For local automated checks with a mocked Telegram API, run `node --test scripts/telegram-bot.test.mjs`.

## Edit business inputs

| File | Edit |
| --- | --- |
| `src/content/studio.ts` | Studio name and wordmark lines, email, social URLs, service line, process, and FAQ |
| `src/content/services.ts` | Service names and scope, required source files, deliverables, creative brief prompts, and any approved price, currency, turnaround, revision allowance, or track limit |
| `src/content/media.ts` | Hero paths and owner-approved work. The first approved comparison is featured on Home. Work and its navigation link appear when there are two or more approved entries. |
| `src/content/merch.ts` | Merch photos, prices and currencies, sizes, size guides, shipping estimates, and approved Stripe Payment Links |
| `src/content/policies.ts` | Owner-reviewed treatment of form data, payment, project files, cancellation and refunds, access, and retention |
| `public/studio.css`, `public/favicon.svg` | Visual identity and favicon. The matching inline bat lives in `src/render.ts`. |

Add public, approved work files under `public/media/` and use paths such as `media/approved-before.mp3`. Use the same excerpt and align the two files to the same start and duration. Measure their integrated loudness and match it while allowing headroom, then check the exported playback and compare by ear. Confirm the artist’s permission and any artwork or attribution requirements. Unreleased material submitted for a project belongs in the private transfer workflow.

The preview comparison, **After Hours**, is an original synthesized instrumental with a rough and processed mix of the same 15-second arrangement. Both source renders measured −16 LUFS integrated before Opus encoding. The preview outputs are built from `assets/` only in preview mode. Geist and Liberation Sans are self-hosted with their licenses in `public/fonts/`.

The built-in image generator produced the atmospheric speaker-grille photograph. The responsive assets are `public/media/speaker-grille-720.webp` and `public/media/speaker-grille-1440.webp`. The generation prompt was “Generate a 3:2 landscape editorial macro photograph for an underground music mixing studio website. One object only: the circular black perforated metal grille of an unbranded studio monitor speaker, filling the right three quarters of the frame with the rim partially cropped, viewed obliquely from very close so circular contours sweep diagonally from top right to lower center. Dense metal perforations with visible rough texture. A single grazing midnight-violet and electric lavender light catches the upper right edge and part of the grille with a soft falloff into velvety near-black. Soft analog film grain and deep black shadows, warm monochromatic purple highlights. Moody tactile independent record sleeve photography, subdued tones but still a clearly readable speaker grille. Left quarter rolls into completely dark negative space. Black backdrop, no room, no other equipment, no people, no text, no typography, no bat, no logos, no illustration, no neon strips, no watermark.”

## Merch catalog

The two examples and their generated clothing photos are for staging. Public builds display “First drop coming soon” until `approvedMerch` contains a product. Add approved product images to `public/media/` and use relative asset paths such as `media/approved-tee.webp`. Enter the real price and currency, sizes currently available, size guide, and estimated shipping before listing a product.

Set `checkout.item` to a live Stripe Payment Link when the hosted checkout handles size selection. Use `checkout.sizes` for live links that sell a specific size. The public catalog displays a price and a Buy button only when an approved product has both a configured price and a valid Stripe link. Confirm the product, price, size, and shipping settings in the Stripe Dashboard before releasing a link. [Stripe Payment Links](https://docs.stripe.com/payment-links/share)

Use `testCheckout` for a separate sandbox price and size links. To see the tee’s sandbox checkout locally, run `PUBLIC_STUDIO_MODE=staging npm run build` then `npm run preview`, or run `PUBLIC_STUDIO_MODE=staging npm run preview:files` and open `preview/merch/index.html`. For hosted staging, limit visitor access to the studio before setting `PUBLIC_STUDIO_MODE=staging` in that deploy context. Other non-production builds show the catalog without checkout links.

Netlify's production context is pinned to `PUBLIC_STUDIO_MODE=production`. The build also treats Netlify `CONTEXT=production` as production if the mode variable is overridden. After an approved release, check the custom domain’s `/merch/` response for the expected public catalog and confirm it contains no `buy.stripe.com/test_` links or staging garments. For a manual public deploy, build with `PUBLIC_STUDIO_MODE=production` and publish that output. [Netlify deploy contexts](https://docs.netlify.com/deploy/deploy-overview/#deploy-contexts)

The built-in image generator produced the staging photos, optimized at 480 and 960 pixels in `assets/merch/`.

<details>
<summary>Image generation prompts</summary>

**Heavyweight Black Tee**

> Use case: product-mockup. Square minimalist ecommerce product photograph of a single heavyweight black short-sleeve T-shirt, front view, laid flat neatly with sleeves relaxed and arranged symmetrically, centered and fully visible with 12% padding on all sides. Blank unbranded black ring-spun heavyweight cotton jersey, structured wide crew neck with visible ribbing, slightly boxy fit, opaque deep near-black with realistic tonal texture and seam details. Matte uniform graphite studio backdrop, subtly plum-toned charcoal, lighter than the shirt. Soft large directional studio light from upper left and restrained soft shadows, straight-on orthographic overhead composition, understated premium streetwear catalog. One item, no person, no props, no lettering, no label, no artwork, no visible branding. No collage, clean edges, highly realistic textile detail.

**Washed Charcoal Hoodie**

> Use case: product-mockup. Square minimalist ecommerce product photograph of a single washed charcoal pullover hoodie, front view, laid flat neatly with sleeves relaxed and arranged symmetrically, hood shaped neatly so the neckline and front are visible. Centered and fully visible with 12% padding on all sides. Blank unbranded heavy garment-dyed cotton, muted washed charcoal gray with realistic slight fading at seams, front kangaroo pocket, ribbed cuffs and hem, simple tonal drawcords. Matte uniform graphite studio backdrop, subtly plum-toned charcoal. Soft large directional studio light from upper left and restrained soft shadows, straight-on orthographic overhead composition, understated premium streetwear catalog. One item, no person, no props, no lettering, no label, no artwork, no visible branding. No collage, clean edges, highly realistic textile detail.

</details>

## Netlify setup and release

1. With owner approval, connect the repository to a studio-owned Netlify project. Use `npm run build` and publish `dist`. Start on a private test deploy with HTTPS. Enable form detection before deploy, set the build variable `PUBLIC_STUDIO_FORMS=enabled`, and redeploy. Keep `PUBLIC_STUDIO_MODE` unset for this review. Confirm `project-brief` is detected with its honeypot and add a verified-submission email notification to the studio inbox. Confirm the inbox if Netlify requires it. [Form setup](https://docs.netlify.com/manage/forms/setup/) · [Notifications](https://docs.netlify.com/manage/forms/notifications/)
2. On the hosted preview, select each service and confirm its preselection is editable. Submit a realistically worded test brief with a controlled email. Check for the acknowledgement after the POST, the saved entry in Forms and the notification in the studio inbox. With JavaScript disabled, submit a second test and verify the standard Netlify confirmation. Check spam handling separately with a filled honeypot. Simulate a network failure in the browser and verify that the form keeps values and explains that receipt is unconfirmed. Check that submissions stay out of the address bar, console and public HTML. Delete the test entries and notifications when done.
3. Confirm the final studio name and wordmark, public email, any social URLs, and production domain. Approve the hero image and any public work and credits. Supply the approved retention and privacy request terms and the cancellation, refund, and delivery-link expiry terms in `src/content/policies.ts`. Complete those entries’ `body` fields and review the existing language. The `preview` text stays confined to preview mode. Once approved, set `studio.ownerApproved` to `true` and set `PUBLIC_STUDIO_MODE=production` with forms enabled. Build and inspect `dist`. Confirm the demo files and links are absent, and repeat the hosted form test on the final HTTPS origin. Review mobile layout, Tab focus, reduced motion, keyboard controls, and audio loading with approved media.
4. Check the deployed responses with `curl -sSI https://YOUR-DOMAIN/` and `curl -sSI https://YOUR-DOMAIN/start/`. Compare with `public/_headers` and verify HTTPS, CSP, frame protection, HSTS, content-type sniffing protection, referrer policy and permissions policy. Confirm the form POST, fonts, and audio in the browser’s Network and Console panels. Confirm a configured comparison makes no audio request before interaction and that a switch preserves playback position. Verify deployed CSS, font, and media types as well as HTTP-to-HTTPS redirection. [Netlify custom headers](https://docs.netlify.com/manage/routing/headers/)
5. Publish only once the owner approves the site and test results. Keep production Stripe setup and any live transaction pending explicit owner approval.

## Project operations

1. Review the brief and confirm scope, deliverables, revisions, timeline, price, and currency in writing. The inquiry is separate from a confirmed start date or payment. Open Invoices in the Stripe Dashboard, create a one-off invoice with the agreed details, and send the Stripe-hosted invoice. Use Stripe test mode for the handoff rehearsal. [Dashboard invoices](https://docs.stripe.com/invoicing/dashboard) · [Hosted Invoice Page](https://docs.stripe.com/invoicing/hosted-invoice-page)
2. Confirm the invoice is paid in Stripe. Create a project-specific private upload destination with the approved file-transfer provider. Use recipient-scoped or otherwise access-restricted links for delivery and verify access from a guest session. Share updates by email or the agreed channel. Keep unreleased files in the private project space.
3. Use studio-owned accounts and MFA for Netlify, Stripe, transfer provider, and inbox. Grant only the access needed and review it whenever a project ends or responsibilities change. Treat briefs and links as untrusted. Review them before opening links and avoid copying personal details into logs, analytics, or public tools.
4. Adopt a retention schedule before launch and update the privacy copy to match. A starting proposal for owner review is 90 days after last contact for declined or inactive briefs, 30 days after final delivery for source files and previews, and 14 days for delivery-link access. Record a deletion date per project, include email and provider copies in the procedure, and handle any legally required invoice retention separately.
5. Later, once a fixed package has approved scope, price, currency, availability, and revision rules, create a single Stripe Payment Link for that package in the Dashboard. Test the link and the paid-project handoff before publishing it. Keep custom projects on the brief-and-invoice flow. [Stripe Payment Links](https://docs.stripe.com/payment-links/create)

## Verification status

- The Node 26 file preview exported successfully. Checks covered all five pages, asset and fragment links, representative contrast, and shared TypeScript and browser-script types. Local simulations covered all six service selections, preview submission blocking, acknowledgement and failure handling, and audio playback state, seeking, version switching, and error recovery. Both Opus files decoded as 15-second stereo excerpts.
- Source-level release checks passed for demo route and markup exclusion, draft policy exclusion, the required policy and owner inputs, and the configured CSP’s same-origin form, font, and media directives. Check the actual `dist` contents and HTTPS responses after the Astro build and staging deploy.
- The terminal retry could not resolve `registry.npmjs.org`, write `.git`, or bind a local HTTP port. `npm ci` needs the generated lockfile, and `npm run check` and `npm run build` need Astro installed. The browser host was unavailable and the terminal browser exited before opening a page. The real-browser pass still needs a working browser runner.
- The hosted rehearsal needs an authorized studio-owned Netlify staging project, access to confirm the studio inbox notification, a Stripe sandbox with invoice access, and an approved private transfer provider. Use a controlled recipient and a separate uninvited session to test access, then delete the test data.
