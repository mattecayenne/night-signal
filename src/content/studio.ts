type Studio = {
  name: string;
  wordmark: readonly string[];
  email?: string;
  social: readonly { platform: 'instagram' | 'telegram'; url: string }[];
  ownerApproved: boolean;
};

export const studio: Studio = {
  name: 'Yessirski Studios',
  wordmark: ['Yessirski', 'Studios'],
  social: [
    { platform: 'instagram', url: 'https://www.instagram.com/yessirskistudios/' },
    { platform: 'telegram', url: 'https://t.me/YessirskiStudiosBot' },
  ],
  ownerApproved: false,
};

export const copy = {
  description: 'Online mixing, mastering, and creative services for independent hip-hop, trap, and adjacent music.',
  line: ['Mixing, mastering & creative services', 'for independent artists.'],
  hero: 'Working online with artists in hip-hop, trap, and the sounds in between.',
  process: [
    { title: 'Send the brief', body: 'Tell us what you’re making, what you need, and when you hope to release it.' },
    { title: 'Agree on the project', body: 'We confirm scope, deliverables, revisions, timing, and price by email, then send a Stripe invoice.' },
    { title: 'Send files and review', body: 'Once payment is confirmed, we send a private transfer link. Listen to review copies and receive the agreed final exports through restricted links.' },
  ],
  faq: [
    { question: 'What files should I prepare?', answer: 'For mixing, prepare labeled WAV trackouts starting at the same point, including your rough mix and any effects that define the sound. For mastering, prepare a stereo WAV premaster with no clipping. Keep the processing you want to hear, and tell us if you used a final limiter. A rough mix and one or two references help explain where you want the record to go.' },
    { question: 'How much will it cost and how long will it take?', answer: 'We quote the project after reviewing your brief. Track count, file readiness, and the requested deliverables help determine the price and schedule.' },
    { question: 'How do revisions and final delivery work?', answer: 'We agree on the revision allowance and final formats before invoicing. You’ll receive review copies and the agreed exports through an access-restricted link.' },
    { question: 'How do I send unreleased music?', answer: 'Wait for the private upload link after payment is confirmed. Keep unreleased audio and private download links out of your brief and direct messages.' },
  ],
};
