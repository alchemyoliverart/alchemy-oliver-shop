import shop from './shop.json';

const baseProjects = [
  {
    id: 1, // petals, pixels, and memory_orchid (title is set in shop.json)
    images: [
      '/petels-Pixels-andmemory_orchid.jpg',
      '/petels-pixels-andmemory_orchid.1.webp',
      '/petals-pixels-andmemory_orchid2Framed.webp'
    ],
    position: 'center',
    description: 'orchid studies,\nunraveled by light and time.\n\nslowly easing back\ninto sharing again.\n\nsomething about\nthe way light moves\nafter shadow -\nhow softness can return,\nquietly, without asking.',
  },
  {
    id: 2, // another fragment_orchid (title is set in shop.json)
    images: [
      '/another_fragment.jpg',
      '/another_fragment1.webp',
      '/another_fragment_framed.webp'
    ],
    position: 'bottom-left',
    description: 'another fragment\n\nfrom the same quiet place\nthe light changed,\nbut the feeling stayed.\n\nbetween bloom and blur:\na slow unraveling,\nwhere shadow folds into softness,\nand absence\nmakes a new kind of shape.\n\nsome things fade.\nothers stay -\njust in different forms.',
  },
  {
    id: 4, // home_grown01 (title is set in shop.json)
    images: [
      '/HomeGrown.jpg',
      '/Home_Grown01.webp',
      '/homegrown03.webp',
    ],
    position: 'bottom-right',
    description: 'made\nwhen the world went quiet\nand the garden stayed.\n\neach flower laid down slowly,\nnot to preserve\nbut to hold\nwhat couldn\'t be held.\n\nhome isn\'t always a place.\nsometimes it\'s a flower\nheld long enough\nto say:\ni\'m still here.',
  },
  {
    id: 5, // oh_poppies_polaroid (title is set in shop.json)
    images: [
      '/Poppies2_A01.jpg',
      '/Poppiess2.webp',
      '/Poppiesa02.webp',
      '/poppies2_a0_new.webp',
    ],
    position: 'top-left',
    description: 'poppies blur,\ncolour bends,\nmemory slips.\n\npressed once.\nseen once.\ngone, but not lost.',
  },
];

// Small square thumbnails for the homepage list: run `node scripts/make-thumbs.mjs`
// after adding a print.
// Title, sold-out flag and stock come from shop.json, which checkout also reads.
const projects = baseProjects.map(p => ({ ...p, ...shop.prints[p.id] }));

export function thumbFor(project) {
  return `/thumbs/print-${project.id}.webp`;
}

export function altTextFor(project) {
  return `${project.title} — limited edition fine art print by Alchemy Oliver`;
}

export default projects;
