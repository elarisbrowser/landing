export const hero = {
  title: 'Meet elaris.',
  description:
    'A cross-platform browser written in Rust, powered by Ladybird. Fast, private, and focused on a better web.',
} as const;

export const demo = {
  src: '/elaris/elaris_demo_3.webp',
  alt: 'Elaris browser window with a sidebar and an empty new tab.',
  width: 2832,
  height: 1786,
} as const;

export const donatorsCopy = {
  label: 'Backed by our sponsors',
  cta: 'Donate',
} as const;

export const roadmap = {
  title: 'Where elaris is headed',
  stages: [
    { name: 'Alpha', note: 'November' },
    { name: 'Public Beta', note: 'December' },
    { name: 'Release', note: 'January' },
  ],
  /** Index of the stage currently in progress. */
  current: 0,
} as const;
