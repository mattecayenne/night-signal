type PolicySection = {
  title: string;
  body: string;
  preview?: string;
};

export const privacy: readonly PolicySection[] = [
  { title: 'Project inquiries', body: 'We use the details you submit to review your request and reply by email. Netlify Forms receives the brief and sends a notification to the studio inbox. If you provide another contact handle, we may use it to coordinate after agreeing on that channel.' },
  { title: 'Payment and project files', body: 'Stripe handles invoice payment on its hosted page. After payment is confirmed, we send a private upload link from the project’s file-transfer provider. Previews and final exports are shared through restricted links. Access is limited to the people who need it to run the project.' },
  {
    title: 'Retention and requests',
    body: '',
    preview: 'Ask the studio about accessing or deleting your information using the published contact email. The studio must approve and publish the applicable retention periods and any required exceptions before launch.',
  },
];

export const terms: readonly PolicySection[] = [
  { title: 'Scope and payment', body: 'A brief is an inquiry. We agree on the scope, deliverables, price, revisions, and timeline in writing before sending a Stripe-hosted invoice. We confirm payment in Stripe before sending the project’s file-transfer link.' },
  { title: 'Source material', body: 'Send only material you are authorized to share. Use the private upload link for unreleased recordings. Include a rough mix and references where useful.' },
  { title: 'Revisions and delivery', body: 'The written quote sets the included revisions, preview format, and final exports. The studio shares previews and agreed exports through restricted links.' },
  {
    title: 'Cancellations, refunds, and link expiry',
    body: '',
    preview: 'The studio will confirm its cancellation and refund terms and delivery-link expiry before launch.',
  },
];

export const policiesReady = [...privacy, ...terms].every(section => section.body.trim().length > 0);
