-- Seed categories, authors, and 30 curated books across 6 genres

-- Mark any legacy demo rows non-featured if present
update public.categories set is_featured = false where slug not in ('fiction-contemporary', 'fantasy', 'science-fiction', 'romance', 'nonfiction', 'mystery-thriller');
update public.books set is_featured = false, is_top_weekly = false, is_bestseller = false where slug not in ('tomorrow-and-tomorrow-and-tomorrow', 'all-the-light-we-cannot-see', 'the-kite-runner', 'where-the-crawdads-sing', 'eleanor-oliphant-is-completely-fine', 'the-hobbit', 'a-game-of-thrones', 'the-way-of-kings', 'the-name-of-the-wind', 'circe', 'dune', '1984', 'foundation', 'the-martian', 'binti', 'pride-and-prejudice', 'outlander', 'red-white-and-royal-blue', 'the-kiss-quotient', 'book-lovers', 'educated', 'sapiens', 'the-immortal-life-of-henrietta-lacks', 'in-cold-blood', 'mans-search-for-meaning', 'gone-girl', 'the-girl-on-the-train', 'the-girl-with-the-dragon-tattoo', 'and-then-there-were-none', 'murder-on-the-orient-express');
update public.authors set is_featured = false where slug not in ('gabrielle-zevin', 'anthony-doerr', 'khaled-hosseini', 'delia-owens', 'gail-honeyman', 'j-r-r-tolkien', 'george-r-r-martin', 'brandon-sanderson', 'patrick-rothfuss', 'madeline-miller', 'frank-herbert', 'george-orwell', 'isaac-asimov', 'andy-weir', 'nnedi-okorafor', 'jane-austen', 'diana-gabaldon', 'casey-mcquiston', 'helen-hoang', 'emily-henry', 'tara-westover', 'yuval-noah-harari', 'rebecca-skloot', 'truman-capote', 'viktor-frankl', 'gillian-flynn', 'paula-hawkins', 'stieg-larsson', 'agatha-christie');

insert into public.categories (slug, name, description, tint_color, cover_image_url, display_order, is_featured)
values
  ('fiction-contemporary', 'Fiction & Contemporary', 'Modern literary fiction, unforgettable friendships, and deeply human stories.', '#EDF4F0', '/images/books/tomorrow-and-tomorrow-and-tomorrow.jpg', 1, true),
  ('fantasy', 'Fantasy', 'Immerse yourself in expansive magical realms, mythic retellings, and intricate world-building.', '#F4F1EA', '/images/books/the-hobbit.jpg', 2, true),
  ('science-fiction', 'Science Fiction', 'Explore speculative futures, interstellar politics, and mind-bending technology.', '#EEF2F5', '/images/books/dune.jpg', 3, true),
  ('romance', 'Romance', 'Discover beloved love stories spanning Regency drawing rooms, time-traveling epics, and modern rom-coms.', '#F5EFEF', '/images/books/pride-and-prejudice.jpg', 4, true),
  ('nonfiction', 'Nonfiction', 'Gain fresh perspectives through gripping memoirs, sweeping human history, and investigative journalism.', '#EFEFEA', '/images/books/educated.jpg', 5, true),
  ('mystery-thriller', 'Mystery & Thriller', 'Twist-filled psychological suspense, locked-room whodunits, and gripping investigations.', '#ECEFF1', '/images/books/gone-girl.jpg', 6, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  tint_color = excluded.tint_color,
  cover_image_url = excluded.cover_image_url,
  display_order = excluded.display_order,
  is_featured = excluded.is_featured;

insert into public.authors (slug, name, bio, avatar_url, book_count, is_featured, display_order)
values
  ('gabrielle-zevin', 'Gabrielle Zevin', 'Acclaimed author of Tomorrow, and Tomorrow, and Tomorrow and celebrated voice in Bokify''s curated literary catalog.', null, 1, true, 1),
  ('anthony-doerr', 'Anthony Doerr', 'Acclaimed author of All the Light We Cannot See and celebrated voice in Bokify''s curated literary catalog.', null, 1, true, 2),
  ('khaled-hosseini', 'Khaled Hosseini', 'Acclaimed author of The Kite Runner and celebrated voice in Bokify''s curated literary catalog.', null, 1, true, 3),
  ('delia-owens', 'Delia Owens', 'Acclaimed author of Where the Crawdads Sing and celebrated voice in Bokify''s curated literary catalog.', null, 1, true, 4),
  ('gail-honeyman', 'Gail Honeyman', 'Acclaimed author of Eleanor Oliphant Is Completely Fine and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 5),
  ('j-r-r-tolkien', 'J.R.R. Tolkien', 'Acclaimed author of The Hobbit and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 6),
  ('george-r-r-martin', 'George R. R. Martin', 'Acclaimed author of A Game of Thrones and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 7),
  ('brandon-sanderson', 'Brandon Sanderson', 'Acclaimed author of The Way of Kings and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 8),
  ('patrick-rothfuss', 'Patrick Rothfuss', 'Acclaimed author of The Name of the Wind and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 9),
  ('madeline-miller', 'Madeline Miller', 'Acclaimed author of Circe and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 10),
  ('frank-herbert', 'Frank Herbert', 'Acclaimed author of Dune and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 11),
  ('george-orwell', 'George Orwell', 'Acclaimed author of 1984 and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 12),
  ('isaac-asimov', 'Isaac Asimov', 'Acclaimed author of Foundation and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 13),
  ('andy-weir', 'Andy Weir', 'Acclaimed author of The Martian and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 14),
  ('nnedi-okorafor', 'Nnedi Okorafor', 'Acclaimed author of Binti and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 15),
  ('jane-austen', 'Jane Austen', 'Acclaimed author of Pride and Prejudice and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 16),
  ('diana-gabaldon', 'Diana Gabaldon', 'Acclaimed author of Outlander and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 17),
  ('casey-mcquiston', 'Casey McQuiston', 'Acclaimed author of Red, White & Royal Blue and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 18),
  ('helen-hoang', 'Helen Hoang', 'Acclaimed author of The Kiss Quotient and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 19),
  ('emily-henry', 'Emily Henry', 'Acclaimed author of Book Lovers and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 20),
  ('tara-westover', 'Tara Westover', 'Acclaimed author of Educated and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 21),
  ('yuval-noah-harari', 'Yuval Noah Harari', 'Acclaimed author of Sapiens: A Brief History of Humankind and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 22),
  ('rebecca-skloot', 'Rebecca Skloot', 'Acclaimed author of The Immortal Life of Henrietta Lacks and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 23),
  ('truman-capote', 'Truman Capote', 'Acclaimed author of In Cold Blood and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 24),
  ('viktor-frankl', 'Viktor Frankl', 'Acclaimed author of Man''s Search for Meaning and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 25),
  ('gillian-flynn', 'Gillian Flynn', 'Acclaimed author of Gone Girl and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 26),
  ('paula-hawkins', 'Paula Hawkins', 'Acclaimed author of The Girl on the Train and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 27),
  ('stieg-larsson', 'Stieg Larsson', 'Acclaimed author of The Girl with the Dragon Tattoo and celebrated voice in Bokify''s curated literary catalog.', null, 1, false, 28),
  ('agatha-christie', 'Agatha Christie', 'Acclaimed author of And Then There Were None and celebrated voice in Bokify''s curated literary catalog.', null, 2, false, 29)
on conflict (slug) do update set
  name = excluded.name,
  bio = excluded.bio,
  book_count = excluded.book_count,
  is_featured = excluded.is_featured,
  display_order = excluded.display_order;

insert into public.books (
  slug, title, subtitle, description, author_id, category_id,
  cover_image_url, price_cents, compare_at_price_cents, rating,
  is_featured, is_top_weekly, is_bestseller, badge_text, published_year, display_order
)
values
  (
    'tomorrow-and-tomorrow-and-tomorrow',
    'Tomorrow, and Tomorrow, and Tomorrow',
    null,
    'Two childhood friends reunite in college to design video games together, navigating ambition, creative partnership, and thirty years of love and loss.',
    (select id from public.authors where slug = 'gabrielle-zevin'),
    (select id from public.categories where slug = 'fiction-contemporary'),
    '/images/books/tomorrow-and-tomorrow-and-tomorrow.jpg',
    2800, 3400, 4.9,
    true, true, true, 'Top Pick', 2022, 1
  ),
  (
    'all-the-light-we-cannot-see',
    'All the Light We Cannot See',
    null,
    'A blind French girl and a German orphan boy cross paths in occupied France as both try to survive the devastation of World War II.',
    (select id from public.authors where slug = 'anthony-doerr'),
    (select id from public.categories where slug = 'fiction-contemporary'),
    '/images/books/all-the-light-we-cannot-see.jpg',
    2600, null, 4.9,
    true, false, true, 'Pulitzer', 2014, 2
  ),
  (
    'the-kite-runner',
    'The Kite Runner',
    null,
    'An unforgettable story of friendship, betrayal, and redemption stretching from peaceful 1970s Kabul to modern-day California.',
    (select id from public.authors where slug = 'khaled-hosseini'),
    (select id from public.categories where slug = 'fiction-contemporary'),
    '/images/books/the-kite-runner.jpg',
    2200, 2700, 4.8,
    false, false, true, null, 2003, 3
  ),
  (
    'where-the-crawdads-sing',
    'Where the Crawdads Sing',
    null,
    'Raised alone in the North Carolina marshes, Kya Clark becomes the prime suspect when a local town favorite is found dead.',
    (select id from public.authors where slug = 'delia-owens'),
    (select id from public.categories where slug = 'fiction-contemporary'),
    '/images/books/where-the-crawdads-sing.jpg',
    2400, null, 4.8,
    false, false, false, null, 2018, 4
  ),
  (
    'eleanor-oliphant-is-completely-fine',
    'Eleanor Oliphant Is Completely Fine',
    null,
    'A socially awkward office worker with a carefully ordered routine discovers warmth, humor, and healing through an unexpected friendship.',
    (select id from public.authors where slug = 'gail-honeyman'),
    (select id from public.categories where slug = 'fiction-contemporary'),
    '/images/books/eleanor-oliphant-is-completely-fine.jpg',
    2100, null, 4.7,
    false, false, false, null, 2017, 5
  ),
  (
    'the-hobbit',
    'The Hobbit',
    null,
    'J.R.R. Tolkien''s foundational adventure follows Bilbo Baggins on a reluctant quest across Middle-earth to reclaim a dwarven kingdom from a dragon.',
    (select id from public.authors where slug = 'j-r-r-tolkien'),
    (select id from public.categories where slug = 'fantasy'),
    '/images/books/the-hobbit.jpg',
    2500, 3000, 4.6,
    true, false, true, 'Classic', 1937, 6
  ),
  (
    'a-game-of-thrones',
    'A Game of Thrones',
    null,
    'George R.R. Martin weaves gritty political intrigue with looming supernatural threats as noble houses clash for control of the Iron Throne.',
    (select id from public.authors where slug = 'george-r-r-martin'),
    (select id from public.categories where slug = 'fantasy'),
    '/images/books/a-game-of-thrones.jpg',
    2900, null, 4.9,
    false, false, true, null, 1996, 7
  ),
  (
    'the-way-of-kings',
    'The Way of Kings',
    null,
    'Brandon Sanderson launches an epic storm-swept saga featuring rigid magic systems, ancient lore, and multi-perspective warfare.',
    (select id from public.authors where slug = 'brandon-sanderson'),
    (select id from public.categories where slug = 'fantasy'),
    '/images/books/the-way-of-kings.jpg',
    3200, 3800, 4.9,
    true, false, false, null, 2010, 8
  ),
  (
    'the-name-of-the-wind',
    'The Name of the Wind',
    null,
    'Patrick Rothfuss crafts a lyrical first-person tale of Kvothe, a legendary magician recounting his rise from a traveling troupe to a renowned university.',
    (select id from public.authors where slug = 'patrick-rothfuss'),
    (select id from public.categories where slug = 'fantasy'),
    '/images/books/the-name-of-the-wind.jpg',
    2700, null, 4.8,
    false, false, false, null, 2007, 9
  ),
  (
    'circe',
    'Circe',
    null,
    'Madeline Miller delivers an intimate mythological retelling centered on a banished goddess honing her witchcraft while crossing paths with famous mortals.',
    (select id from public.authors where slug = 'madeline-miller'),
    (select id from public.categories where slug = 'fantasy'),
    '/images/books/circe.jpg',
    2600, 3100, 4.9,
    true, false, true, 'Bestseller', 2018, 10
  ),
  (
    'dune',
    'Dune',
    null,
    'Frank Herbert''s sweeping space opera examines ecology, religion, and empire on the desert planet Arrakis.',
    (select id from public.authors where slug = 'frank-herbert'),
    (select id from public.categories where slug = 'science-fiction'),
    '/images/books/dune.jpg',
    2900, 3500, 4.5,
    true, true, true, 'Essential', 1965, 11
  ),
  (
    '1984',
    '1984',
    null,
    'George Orwell presents a chilling dystopian warning about totalitarian surveillance, propaganda, and the manipulation of truth.',
    (select id from public.authors where slug = 'george-orwell'),
    (select id from public.categories where slug = 'science-fiction'),
    '/images/books/1984.jpg',
    1900, null, 4.9,
    false, false, true, null, 1949, 12
  ),
  (
    'foundation',
    'Foundation',
    null,
    'Isaac Asimov blends mathematics and galactic history as a scientist attempts to preserve human knowledge before a vast empire collapses.',
    (select id from public.authors where slug = 'isaac-asimov'),
    (select id from public.categories where slug = 'science-fiction'),
    '/images/books/foundation.jpg',
    2300, null, 4.8,
    false, false, false, null, 1951, 13
  ),
  (
    'the-martian',
    'The Martian',
    null,
    'Andy Weir builds a science-driven survival thriller around an astronaut stranded on Mars who must engineer his own rescue.',
    (select id from public.authors where slug = 'andy-weir'),
    (select id from public.categories where slug = 'science-fiction'),
    '/images/books/the-martian.jpg',
    2400, 2900, 4.9,
    false, false, true, null, 2011, 14
  ),
  (
    'binti',
    'Binti',
    null,
    'Nnedi Okorafor offers a vibrant Afrofuturist journey following a young mathematician leaving Earth for an intergalactic university.',
    (select id from public.authors where slug = 'nnedi-okorafor'),
    (select id from public.categories where slug = 'science-fiction'),
    '/images/books/binti.jpg',
    1800, null, 4.7,
    false, false, false, null, 2015, 15
  ),
  (
    'pride-and-prejudice',
    'Pride and Prejudice',
    null,
    'Jane Austen''s witty social classic tracks the slow-burn romance between sharp-tongued Elizabeth Bennet and proud Mr. Darcy.',
    (select id from public.authors where slug = 'jane-austen'),
    (select id from public.categories where slug = 'romance'),
    '/images/books/pride-and-prejudice.jpg',
    1900, 2400, 4.7,
    true, false, true, 'Classic', 1813, 16
  ),
  (
    'outlander',
    'Outlander',
    null,
    'Diana Gabaldon combines historical adventure and time travel when a World War II nurse is swept back to 18th-century Scotland.',
    (select id from public.authors where slug = 'diana-gabaldon'),
    (select id from public.categories where slug = 'romance'),
    '/images/books/outlander.jpg',
    2700, null, 4.8,
    false, false, false, null, 1991, 17
  ),
  (
    'red-white-and-royal-blue',
    'Red, White & Royal Blue',
    null,
    'Casey McQuiston delivers a charming enemies-to-lovers rom-com between the U.S. President''s son and a British prince.',
    (select id from public.authors where slug = 'casey-mcquiston'),
    (select id from public.categories where slug = 'romance'),
    '/images/books/red-white-and-royal-blue.jpg',
    2200, 2700, 4.8,
    false, false, true, null, 2019, 18
  ),
  (
    'the-kiss-quotient',
    'The Kiss Quotient',
    null,
    'Helen Hoang flips classic tropes in a heartfelt contemporary romance about an econometrician who hires an escort to teach her dating skills.',
    (select id from public.authors where slug = 'helen-hoang'),
    (select id from public.categories where slug = 'romance'),
    '/images/books/the-kiss-quotient.jpg',
    2100, null, 4.7,
    false, false, false, null, 2018, 19
  ),
  (
    'book-lovers',
    'Book Lovers',
    null,
    'Emily Henry brings banter-filled small-town charm as a cutthroat literary agent repeatedly crosses paths with a brooding editor.',
    (select id from public.authors where slug = 'emily-henry'),
    (select id from public.categories where slug = 'romance'),
    '/images/books/book-lovers.jpg',
    2300, 2800, 4.8,
    false, false, true, null, 2022, 20
  ),
  (
    'educated',
    'Educated',
    null,
    'Tara Westover recounts her extraordinary resilience growing up isolated from formal schooling before earning a doctorate from Cambridge.',
    (select id from public.authors where slug = 'tara-westover'),
    (select id from public.categories where slug = 'nonfiction'),
    '/images/books/educated.jpg',
    2600, 3100, 4.9,
    true, false, true, 'Memoir', 2018, 21
  ),
  (
    'sapiens',
    'Sapiens: A Brief History of Humankind',
    null,
    'Yuval Noah Harari offers a big-picture synthesis of how Homo sapiens evolved from prehistoric foragers to global architects.',
    (select id from public.authors where slug = 'yuval-noah-harari'),
    (select id from public.categories where slug = 'nonfiction'),
    '/images/books/sapiens.jpg',
    2900, null, 4.9,
    false, false, true, null, 2011, 22
  ),
  (
    'the-immortal-life-of-henrietta-lacks',
    'The Immortal Life of Henrietta Lacks',
    null,
    'Rebecca Skloot investigates the medical ethics and human story behind the unknowing donor of the world''s first immortal cell line.',
    (select id from public.authors where slug = 'rebecca-skloot'),
    (select id from public.categories where slug = 'nonfiction'),
    '/images/books/the-immortal-life-of-henrietta-lacks.jpg',
    2400, null, 4.8,
    false, false, false, null, 2010, 23
  ),
  (
    'in-cold-blood',
    'In Cold Blood',
    null,
    'Truman Capote pioneers narrative true crime by reconstructing a brutal quadruple murder in rural Kansas with novelistic detail.',
    (select id from public.authors where slug = 'truman-capote'),
    (select id from public.categories where slug = 'nonfiction'),
    '/images/books/in-cold-blood.jpg',
    2200, null, 4.8,
    false, false, false, null, 1965, 24
  ),
  (
    'mans-search-for-meaning',
    'Man''s Search for Meaning',
    null,
    'Viktor Frankl blends Holocaust survival memoir and psychology to show how finding purpose sustains human endurance.',
    (select id from public.authors where slug = 'viktor-frankl'),
    (select id from public.categories where slug = 'nonfiction'),
    '/images/books/mans-search-for-meaning.jpg',
    1900, 2400, 4.6,
    false, false, true, null, 1946, 25
  ),
  (
    'gone-girl',
    'Gone Girl',
    null,
    'On the morning of their fifth wedding anniversary, Amy Dunne vanishes—leaving behind a trail of clues that turns media scrutiny onto her husband.',
    (select id from public.authors where slug = 'gillian-flynn'),
    (select id from public.categories where slug = 'mystery-thriller'),
    '/images/books/gone-girl.jpg',
    2400, 2900, 4.8,
    false, false, true, 'Thriller', 2012, 26
  ),
  (
    'the-girl-on-the-train',
    'The Girl on the Train',
    null,
    'A daily commuter becomes entangled in a missing-person investigation after witnessing something shocking from the train window.',
    (select id from public.authors where slug = 'paula-hawkins'),
    (select id from public.categories where slug = 'mystery-thriller'),
    '/images/books/the-girl-on-the-train.jpg',
    2200, null, 4.7,
    false, false, false, null, 2015, 27
  ),
  (
    'the-girl-with-the-dragon-tattoo',
    'The Girl with the Dragon Tattoo',
    null,
    'A disgraced journalist and a brilliant hacker join forces to solve a forty-year-old disappearance inside a powerful Swedish family.',
    (select id from public.authors where slug = 'stieg-larsson'),
    (select id from public.categories where slug = 'mystery-thriller'),
    '/images/books/the-girl-with-the-dragon-tattoo.jpg',
    2600, null, 4.8,
    false, false, true, null, 2005, 28
  ),
  (
    'and-then-there-were-none',
    'And Then There Were None',
    null,
    'Ten strangers invited to a remote island mansion are accused of past crimes—and begin to disappear one by one.',
    (select id from public.authors where slug = 'agatha-christie'),
    (select id from public.categories where slug = 'mystery-thriller'),
    '/images/books/and-then-there-were-none.jpg',
    2000, 2500, 4.4,
    false, false, true, null, 1939, 29
  ),
  (
    'murder-on-the-orient-express',
    'Murder on the Orient Express',
    null,
    'Detective Hercule Poirot investigates a midnight murder aboard a snowbound luxury train where every passenger holds a secret.',
    (select id from public.authors where slug = 'agatha-christie'),
    (select id from public.categories where slug = 'mystery-thriller'),
    '/images/books/murder-on-the-orient-express.jpg',
    2000, null, 4.9,
    false, false, true, null, 1934, 30
  )
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  author_id = excluded.author_id,
  category_id = excluded.category_id,
  cover_image_url = excluded.cover_image_url,
  price_cents = excluded.price_cents,
  compare_at_price_cents = excluded.compare_at_price_cents,
  rating = excluded.rating,
  is_featured = excluded.is_featured,
  is_top_weekly = excluded.is_top_weekly,
  is_bestseller = excluded.is_bestseller,
  badge_text = excluded.badge_text,
  published_year = excluded.published_year,
  display_order = excluded.display_order;

insert into public.blog_posts (
  slug, title, excerpt, category, read_time_minutes,
  cover_image_url, inset_image_url, content_intro, callout_quote,
  section_heading, section_body, highlights,
  closing_heading, closing_body,
  author_name, author_role, author_bio, author_avatar_url,
  is_featured, published_at
)
values
  (
    'turning-a-new-leaf-embracing-fresh-beginnings',
    'Turning a New Leaf: Embracing Fresh Beginnings',
    'Join us on a journey of reinvention and quiet clarity through our seasonal reading picks. Discover practical rituals for building a meaningful personal library.',
    'Reading Culture',
    5,
    '/images/blog/turning-a-new-leaf.jpg',
    '/images/books/the-castle.jpg',
    'Every new reading season invites a slower rhythm. When we step away from endless scrolling and return to linen-bound pages, our attention settles into deeper cadence.',
    'The purpose of a great bookshop is not simply to stock shelves, but to guide curious minds toward stories that transform how they see the world.',
    'Building a Ritual Around Quiet Pages.',
    'Creating space for unhurried reading transforms ordinary mornings into restorative sanctuaries.',
    '["Rotate seasonal hardcovers on your bedside table", "Keep a linen notebook for favorite passages", "Explore independent debuts alongside timeless classics", "Share annotated editions with friends and reading clubs"]'::jsonb,
    'Begin Your Next Chapter Today.',
    'Browse our curated Peak 30 selections and let one unexpected title anchor your week.',
    'Suzanne den Broek',
    'Senior Literary Editor',
    'Contemporary novelist and book curator exploring slow reading rituals, independent publishing, and tactile book design.',
    '/images/authors/suzanne-den-broek.jpg',
    true,
    '2026-07-05T09:00:00.000Z'
  ),
  (
    'a-page-turners-enthralling-literary',
    'A Page-Turner''s Enthralling Literary',
    'The Truth About Book Libraries & Independent Reading Rooms.',
    'Book Craft',
    6,
    '/images/blog/page-turner-journal.jpg',
    '/images/books/hide-and-seek.jpg',
    'Step into the captivating realm of independent book libraries, where literary dreams come alive. Each shelf stands as a sanctuary for bibliophiles.',
    'A thoughtfully curated library offers relevant, enduring stories that challenge perspective and invite quiet reflection across every stage of life.',
    'Understanding The Background Of Library.',
    'A reading room is far more than a repository of printed paper; it is a living conversation across generations.',
    '["Library of timeless page-turner editions", "Exploring the evolution of literary craft", "Delving into independent reading sanctuaries", "Chronicles of knowledge and quiet storytelling"]'::jsonb,
    'Truth Of Book Library.',
    'Prepare to embark on an unforgettable journey through our curated shelves.',
    'Olivia Wilson',
    'Content Creator & Novelist',
    'Author and literary essayist sharing thoughtful reflections on library architecture, narrative pacing, and collectible editions.',
    '/images/authors/olivia-wilson.jpg',
    false,
    '2026-06-25T10:00:00.000Z'
  ),
  (
    'exploring-the-wanderlust-expressive-word',
    'Exploring the Wanderlust Expressive Word',
    'Evening reading habits that spark curiosity and creative renewal.',
    'Reading Culture',
    4,
    '/images/blog/evening-reading-desk.jpg',
    '/images/books/listen-to-silence.jpg',
    'There is a singular calm to opening a hardcover at dusk under a warm desk lamp. Away from notifications, prose regains its natural cadence.',
    'Reading at dusk turns the final hour of the day from passive fatigue into active imagination.',
    'Designing an Evening Desk Sanctuary.',
    'You do not need an entire library wing—just warm light, a pen for marginalia, and a book chosen purely out of curiosity.',
    '["Warm ambient lighting over harsh blue screens", "Keeping a reading glasses tray and bookmark nearby", "Alternating dense essays with brisk novels", "Marking sentences worth revisiting months later"]'::jsonb,
    'Make Tonight Quiet Again.',
    'Leave your phone in another room tonight and spend twenty minutes with a book from your bedside stack.',
    'Thomas Bergeron',
    'Literary Essayist',
    'Essayist and bookshop curator celebrating independent voices, slow evenings, and timeless prose.',
    '/images/authors/thomas-bergeron.jpg',
    false,
    '2026-05-12T09:30:00.000Z'
  )
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  category = excluded.category,
  cover_image_url = excluded.cover_image_url,
  is_featured = excluded.is_featured;

