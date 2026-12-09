/* Lumi's books, in one place for Lumi's page (the wheel, its adventure card and the books) and the Library.
   On Shopify: books are products in two collections; amazon = a URL metafield, start/ask = metafields
   on the six Wonder Trails books (the card that appears after spinning the wheel).
   amazon: '#' until the client sends each book's Amazon link (marked NEEDS INPUT on the page).
   Card copy: see the "Lumi's wheel: adventure card copy" document (start = read aloud, ask = their turn). */
window.NN_BOOKS = {
  wonder: {
    name: 'Lumi’s Wonder Trails', facts: ['Ages 2–4', 'Illustrated paperback', 'AED 49'],
    books: [
      { slug: 'all-aboard', title: 'All Aboard!', cover: 1, amazon: '#',
        line: 'A snowy train ride with a confused penguin and surprises at every stop.',
        start: 'Toot toot! The night train puffs through the snow, and Lumi has the best seat. At the first stop, Penguin climbs aboard with a suitcase and a map held upside down. “Is this the way to the seaside?” he asks.',
        ask: 'Where do you think Penguin is really going?' },
      { slug: 'whos-hiding', title: 'Who’s Hiding?', cover: 2, amazon: '#',
        line: 'Someone is hiding at the animal clinic, and Lumi is on the case.',
        start: 'Under the old oak tree, the little animal clinic is open late. Doctor Teddy listens with his stethoscope, Bunny holds out a bandaged paw and Mouse keeps an ice pack on his head. Then Lumi spots two fuzzy ears peeking out from behind the tree.',
        ask: 'Who do you think is hiding?' },
      { slug: 'living-sandcastle', title: 'The Living Sandcastle', cover: 3, amazon: '#',
        line: 'A beach day turns magical when a sandcastle comes to life.',
        start: 'The sun has gone down, but the biggest sandcastle on the beach is still awake. Its windows glow, its little faces blink, and a crab in a golden crown waves Lumi over to the drawbridge.',
        ask: 'What do you think the crab wants to show him?' },
      { slug: 'sea-of-surprises', title: 'The Sea of Surprises', cover: 4, amazon: '#',
        line: 'Lumi sails a night sea to help a little friend find home.',
        start: 'The sea is calm and silver under the moon. Lumi lifts his lantern and sets sail. A bottle bobs past with a message inside, a jellyfish glows below, and a small voice calls from the waves: “I can’t find my way home!”',
        ask: 'Who do you think needs Lumi’s help?' },
      { slug: 'knock-knock', title: 'Knock, Knock!', cover: 5, amazon: '#',
        line: 'Three mysterious doors in the desert, and a surprise behind each.',
        start: 'Out in the warm desert sand stand three doors, all on their own: one with a moon, one with a star and one with a heart. Camel has brought the key. Lumi takes a deep breath and knocks on the first one. Knock, knock!',
        ask: 'Who do you think will answer?' },
      { slug: 'balloon-tree', title: 'The Balloon Tree', cover: 6, amazon: '#',
        line: 'A tree that grows balloons, and every one holds a surprise.',
        start: 'At the edge of the meadow grows a tree with balloons instead of apples. One holds a tiny moon, one holds a cloud. Bunny climbs the ladder, Giraffe catches the sparkles, and Lumi reaches for the very first string.',
        ask: 'What do you think is inside his balloon?' }
    ]
  },
  lessons: {
    name: 'Little Lessons for Growing Minds', facts: ['Ages 2–5', 'Illustrated paperback', 'AED 49'],
    books: [
      { slug: 'mama-always-comes-back', title: 'Mama Always Comes Back', cover: 7, line: 'A gentle story for goodbyes and time apart.' },
      { slug: 'pause-button', title: 'The Pause Button', cover: 8, line: 'For the big feelings that arrive when screen time ends.' },
      { slug: 'bye-bye-pacifier', title: 'Bye-Bye Pacifier', cover: 9, line: 'Saying goodbye to a familiar comfort, one small step at a time.' },
      { slug: 'one-tiny-taste', title: 'One Tiny Taste', cover: 10, line: 'Trying new food, made into a little adventure.' },
      { slug: 'when-hands-feel-mad', title: 'When Hands Feel Mad', cover: 11, line: 'Understanding anger, and gentler ways to show it.' }
    ]
  },
  // the six slices of the printed wheel, clockwise from the top
  wheel: ['whos-hiding', 'living-sandcastle', 'balloon-tree', 'all-aboard', 'sea-of-surprises', 'knock-knock'],
  cover: function (b) { return 'assets/img/books/book-' + (b.cover < 10 ? '0' : '') + b.cover + '.webp'; },
  find: function (slug) { var all = this.wonder.books.concat(this.lessons.books); for (var i = 0; i < all.length; i++) if (all[i].slug === slug) return all[i]; return null; }
};
