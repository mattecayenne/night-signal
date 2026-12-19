type QuoteDetails = {
  price?: { amount: number; currency: string };
  turnaround?: string;
  revisions?: string;
  trackLimit?: number;
};

type Service = {
  id: string;
  name: string;
  summary: string;
  submit: string;
  delivery: string;
  creativePrompt?: string;
  quote: QuoteDetails;
};

export const services: readonly Service[] = [
  {
    id: 'mix-master',
    name: 'Mix & Master',
    summary: 'From individual tracks to a finished release master.',
    submit: 'Send labeled WAV trackouts aligned to the same start point, your rough mix, and references. Include printed effects that are essential to the sound.',
    delivery: 'A stereo mix preview for review and a final stereo WAV master. Instrumentals, clean versions, and other alternate exports can be agreed in the quote.',
    quote: {},
  },
  {
    id: 'mastering',
    name: 'Mastering',
    summary: 'Final polish and delivery for a mix you already love.',
    submit: 'Send a stereo WAV premaster at the mix session’s sample rate, with no clipping, plus any release specs and references. Tell us about any limiter or clipping used for creative effect.',
    delivery: 'A mastered stereo WAV in the agreed delivery format. Tell us if you need additional formats or versions.',
    quote: {},
  },
  {
    id: 'cover-artwork',
    name: 'Cover Artwork',
    summary: 'Custom cover artwork for singles, EPs, and albums.',
    submit: 'Share the release title, visual direction, references, and any formats or dimensions you need.',
    delivery: 'Custom cover artwork in the agreed formats. We confirm final deliverables and usage rights in the quote.',
    creativePrompt: 'Share any release title, visual direction, references, or formats you have in mind.',
    quote: {},
  },
  {
    id: 'lyrics-songwriting',
    name: 'Lyrics & Songwriting',
    summary: 'Original lyrics, hooks, and verses, or help developing a draft.',
    submit: 'Tell us the language, mood, subject, and sections you need. Let us know if you have a draft you want to develop.',
    delivery: 'Original lyrics or help developing the agreed sections of your draft. We confirm credits and rights in the quote.',
    creativePrompt: 'Share any language, mood, subject, or song sections you have in mind.',
    quote: {},
  },
  {
    id: 'custom-beat-production',
    name: 'Custom Beat Production',
    summary: 'An original instrumental tailored to you and your release.',
    submit: 'Share the genre, reference tracks, and BPM if you know it. Tell us whether you need separate trackouts.',
    delivery: 'An original instrumental and any agreed trackouts. We confirm deliverables and licensing terms in the quote.',
    creativePrompt: 'Share any genre, references, or BPM you have in mind, and let us know if you need trackouts.',
    quote: {},
  },
  {
    id: 'custom-projects',
    name: 'Custom Projects',
    summary: 'EPs, albums, alternate versions, and projects with a wider scope.',
    submit: 'Share the track list, rough mixes, references, your release plan, and any special delivery requirements. We’ll confirm which trackouts or premastered WAVs to prepare.',
    delivery: 'A project-specific set of mixes, masters, or additional versions, with the final exports agreed before invoicing.',
    quote: {},
  },
];
