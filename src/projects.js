const projects = [
  {
    id: 1,
    title: 'petals, pixels, and memory_orchid',
    images: [
      '/petels-Pixels-andmemory_orchid.jpg',
      '/petels-pixels-andmemory_orchid.1.webp',
      '/petals-pixels-andmemory_orchid2Framed.webp'
    ],
    position: 'center',
    description: 'orchid studies,\nunraveled by light and time.\n\nslowly easing back\ninto sharing again.\n\nsomething about\nthe way light moves\nafter shadow -\nhow softness can return,\nquietly, without asking.',
    soldOut: false,
    // Edition of 10 per size. Lower these by hand as prints sell.
    remaining: { A3: 10, A2: 10, A1: 10 },
  },
  {
    id: 2,
    title: 'another fragment_orchid',
    images: [
      '/another_fragment.jpg',
      '/another_fragment1.webp',
      '/another_fragment_framed.webp'
    ],
    position: 'bottom-left',
    description: 'another fragment\n\nfrom the same quiet place\nthe light changed,\nbut the feeling stayed.\n\nbetween bloom and blur:\na slow unraveling,\nwhere shadow folds into softness,\nand absence\nmakes a new kind of shape.\n\nsome things fade.\nothers stay -\njust in different forms.',
    soldOut: false,
    // Edition of 10 per size. Lower these by hand as prints sell.
    remaining: { A3: 10, A2: 10, A1: 10 },
  },
  {
    id: 4,
    title: 'home_grown01',
    images: [
      '/HomeGrown.jpg',
      '/Home_Grown01.webp',
      '/homegrown03.webp',
    ],
    position: 'bottom-right',
    description: 'made\nwhen the world went quiet\nand the garden stayed.\n\neach flower laid down slowly,\nnot to preserve\nbut to hold\nwhat couldn\'t be held.\n\nhome isn\'t always a place.\nsometimes it\'s a flower\nheld long enough\nto say:\ni\'m still here.',
    soldOut: false,
    // Edition of 10 per size. Lower these by hand as prints sell.
    remaining: { A3: 10, A2: 10, A1: 10 },
  },
  {
    id: 5,
    title: 'oh_poppies_polaroid',
    images: [
      '/Poppies2_A01.jpg',
      '/Poppiess2.webp',
      '/Poppiesa02.webp',
      '/poppies2_a0_new.webp',
    ],
    position: 'top-left',
    description: 'poppies blur,\ncolour bends,\nmemory slips.\n\npressed once.\nseen once.\ngone, but not lost.',
    soldOut: false,
    // Edition of 10 per size. Lower these by hand as prints sell.
    remaining: { A3: 10, A2: 10, A1: 10 },
  },
];

// Small square thumbnails for the homepage list: run `node scripts/make-thumbs.mjs`
// after adding a print.
export function thumbFor(project) {
  return `/thumbs/print-${project.id}.webp`;
}

export function altTextFor(project) {
  return `${project.title} — limited edition fine art print by Alchemy Oliver`;
}

export default projects;
