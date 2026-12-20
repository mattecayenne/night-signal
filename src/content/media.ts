export type Comparison = {
  id: string;
  title: string;
  description: string;
  before: string;
  after: string;
  seconds: number;
  peaks: readonly number[];
};

export type Release = {
  id: string;
  title: string;
  description: string;
  artwork: string;
  artworkAlt: string;
};

export const approvedWork: readonly (Comparison | Release)[] = [];
export const heroImage = {
  small: 'media/speaker-grille-720.webp',
  large: 'media/speaker-grille-1440.webp',
};

export const demo: Comparison = {
  id: 'after-hours',
  title: 'After Hours',
  description: 'Original studio instrumental. Same excerpt, level-matched.',
  before: 'demo/before.opus',
  after: 'demo/after.opus',
  seconds: 15,
  peaks: [
    84, 57, 47, 47, 49, 77, 58, 44, 45, 83, 57, 77, 53,
    88, 58, 69, 67, 55, 54, 78, 52, 50, 43, 60, 67, 43,
    84, 61, 48, 46, 49, 74, 62, 45, 45, 78, 61, 73, 53,
    84, 61, 62, 70, 56, 57, 71, 53, 51, 43, 61, 71, 47,
    89, 58, 48, 47, 49, 77, 59, 44, 45, 83, 57, 76, 52,
    88, 58, 69, 68, 55, 54, 78, 52, 51, 43, 60, 68, 44,
    84, 62, 48, 46, 48, 74, 62, 45, 45, 78, 60, 72, 54,
    83, 61, 62, 70, 56, 57, 71, 53, 51, 43, 61, 70, 42,
  ],
};

export function isComparison(work: Comparison | Release): work is Comparison {
  return 'before' in work;
}
