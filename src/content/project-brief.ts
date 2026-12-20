export const projectBrief = {
  name: { label: 'Name or artist name', maxLength: 100 },
  email: { label: 'Email', maxLength: 254 },
  service: { label: 'Service' },
  trackCount: { label: 'Track count', min: 1, max: 200 },
  targetDate: { label: 'Target date', max: '9999-12-31' },
  notes: {
    label: 'Notes or creative direction',
    maxLength: 2000,
    hint: 'Tell us what’s ready and what you want to change. Keep audio and private file links out of your brief.',
  },
  reference: {
    label: 'Reference track link',
    maxLength: 500,
    hint: 'Use a public link for a reference track.',
  },
} as const;
