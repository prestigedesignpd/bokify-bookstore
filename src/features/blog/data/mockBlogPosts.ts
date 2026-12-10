import aboutFlatlayImg from '@/assets/about/about-flatlay.jpg'
import aboutReaderImg from '@/assets/about/about-reader.jpg'
import jonathanAvatar from '@/assets/authors/jonathan-jackson.jpg'
import justineAvatar from '@/assets/authors/justine-millet.jpg'
import oliviaAvatar from '@/assets/authors/olivia-wilson.jpg'
import simonAvatar from '@/assets/authors/simon-chevallier.png'
import suzanneAvatar from '@/assets/authors/suzanne-den-broek.jpg'
import thomasAvatar from '@/assets/authors/thomas-bergeron.jpg'
import enchantingWonderlandImg from '@/assets/blog/enchanting-wonderland.jpg'
import eveningDeskImg from '@/assets/blog/evening-reading-desk.jpg'
import pageTurnerImg from '@/assets/blog/page-turner-journal.jpg'
import readingRendezvousImg from '@/assets/blog/reading-rendezvous.jpg'
import turningNewLeafImg from '@/assets/blog/turning-a-new-leaf.jpg'
import wordsUnleashedImg from '@/assets/blog/words-unleashed.jpg'
import type { BlogPost } from '../types/blog.types'

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: '40000000-0000-4000-8000-000000000001',
    slug: 'turning-a-new-leaf-embracing-fresh-beginnings',
    title: 'Turning a New Leaf: Embracing Fresh Beginnings',
    excerpt:
      'Join us on a journey of reinvention and quiet clarity through our seasonal reading picks. Discover practical rituals for building a meaningful personal library.',
    category: 'Reading Culture',
    read_time_minutes: 5,
    cover_image_url: turningNewLeafImg,
    inset_image_url: aboutFlatlayImg,
    content_intro:
      'Every new reading season invites a slower rhythm. When we step away from endless scrolling and return to linen-bound pages, our attention settles into deeper cadence.\n\nWhether you keep a single bedside volume or curate an entire wall of contemporary fiction, building a thoughtful shelf starts with choosing stories that linger long after the final chapter.',
    callout_quote:
      'The purpose of a great bookshop is not simply to stock shelves, but to guide curious minds toward stories that transform how they see the world.',
    section_heading: 'Building a Ritual Around Quiet Pages.',
    section_body:
      'Creating space for unhurried reading transforms ordinary mornings into restorative sanctuaries. A warm cup, soft daylight, and a deliberate stack of three to five books keep curiosity alive without overwhelm.',
    highlights: [
      'Rotate seasonal hardcovers on your bedside table',
      'Keep a linen notebook for favorite passages',
      'Explore independent debuts alongside timeless classics',
      'Share annotated editions with friends and reading clubs',
    ],
    closing_heading: 'Begin Your Next Chapter Today.',
    closing_body:
      'Browse our curated Peak 30 selections and let one unexpected title anchor your week. Sometimes a single chapter is all it takes to turn a new leaf.',
    author_name: 'Suzanne den Broek',
    author_role: 'Senior Literary Editor',
    author_bio:
      'Contemporary novelist and book curator exploring slow reading rituals, independent publishing, and tactile book design.',
    author_avatar_url: suzanneAvatar,
    is_featured: true,
    published_at: '2026-07-05T09:00:00.000Z',
  },
  {
    id: '40000000-0000-4000-8000-000000000002',
    slug: 'a-page-turners-enthralling-literary',
    title: "A Page-Turner's Enthralling Literary",
    excerpt:
      'The Truth About Book Libraries & Independent Reading Rooms.',
    category: 'Book Craft',
    read_time_minutes: 6,
    cover_image_url: pageTurnerImg,
    inset_image_url: aboutFlatlayImg,
    content_intro:
      'Step into the captivating realm of independent book libraries, where literary dreams come alive. Each shelf stands as a sanctuary for bibliophiles, offering a collection that bridges timeless genres and bold contemporary voices.\n\nFrom sunlit reading corners to quiet archival desks, every detail invites readers to linger and explore stories waiting to be discovered.',
    callout_quote:
      'A thoughtfully curated library offers relevant, enduring stories that challenge perspective and invite quiet reflection across every stage of life.',
    section_heading: 'Understanding The Background Of Library.',
    section_body:
      'A reading room is far more than a repository of printed paper; it is a living conversation across generations. With every turn of a page, you uncover why tactile books endure in a noisy digital era.',
    highlights: [
      'Library of timeless page-turner editions',
      'Exploring the evolution of literary craft',
      'Delving into independent reading sanctuaries',
      'Chronicles of knowledge and quiet storytelling',
    ],
    closing_heading: 'Truth Of Book Library.',
    closing_body:
      'Prepare to embark on an unforgettable journey through our curated shelves—a testament to the enduring power of stories that invite both avid readers and curious newcomers into boundless wonder.',
    author_name: 'Olivia Wilson',
    author_role: 'Content Creator & Novelist',
    author_bio:
      'Author and literary essayist sharing thoughtful reflections on library architecture, narrative pacing, and collectible editions.',
    author_avatar_url: oliviaAvatar,
    is_featured: false,
    published_at: '2026-06-25T10:00:00.000Z',
  },
  {
    id: '40000000-0000-4000-8000-000000000003',
    slug: 'enchanting-literary-wonderland-imagination',
    title: 'Enchanting Literary Wonderland Imagination',
    excerpt:
      'How speculative and atmospheric fiction expands our sense of possibility.',
    category: 'Author Stories',
    read_time_minutes: 5,
    cover_image_url: enchantingWonderlandImg,
    inset_image_url: aboutReaderImg,
    content_intro:
      'Atmospheric fiction possesses a rare alchemy: within three paragraphs, rain on distant pine needles feels closer than the room around you.\n\nWriters of dark fantasy and speculative mystery craft worlds governed by emotional truth, inviting readers to question what waits just beyond the familiar treeline.',
    callout_quote:
      'World-building shines brightest when every lantern, forest path, and whispered legend mirrors a deeply human choice.',
    section_heading: 'Why Atmospheric Storytelling Endures.',
    section_body:
      'Readers return to speculative fiction because metaphor lets us examine courage, memory, and wonder from fresh vantage points.',
    highlights: [
      'Sensory details that anchor fantastical worlds',
      'Character-driven tension over spectacle alone',
      'Cover art that extends the mood of the prose',
      'Collectible editions built for repeated rereading',
    ],
    closing_heading: 'Step Beyond the Treeline.',
    closing_body:
      'Explore Forbidden Forest and our Science Fiction shelf to experience speculative storytelling at its most immersive.',
    author_name: 'Jonathan Jackson',
    author_role: 'Mystery & Fantasy Author',
    author_bio:
      'Storyteller exploring hidden forests, coastal mysteries, and the craft of immersive world-building.',
    author_avatar_url: jonathanAvatar,
    is_featured: false,
    published_at: '2026-05-25T11:00:00.000Z',
  },
  {
    id: '40000000-0000-4000-8000-000000000004',
    slug: 'exploring-the-wanderlust-expressive-word',
    title: 'Exploring the Wanderlust Expressive Word',
    excerpt:
      'Evening reading habits that spark curiosity and creative renewal.',
    category: 'Reading Culture',
    read_time_minutes: 4,
    cover_image_url: eveningDeskImg,
    inset_image_url: aboutReaderImg,
    content_intro:
      'There is a singular calm to opening a hardcover at dusk under a warm desk lamp. Away from notifications, prose regains its natural cadence.\n\nEven twenty unhurried minutes before sleep reshapes how we think, dream, and articulate our own ideas the following morning.',
    callout_quote:
      'Reading at dusk turns the final hour of the day from passive fatigue into active imagination.',
    section_heading: 'Designing an Evening Desk Sanctuary.',
    section_body:
      'You do not need an entire library wing—just warm light, a pen for marginalia, and a book chosen purely out of curiosity.',
    highlights: [
      'Warm ambient lighting over harsh blue screens',
      'Keeping a reading glasses tray and bookmark nearby',
      'Alternating dense essays with brisk novels',
      'Marking sentences worth revisiting months later',
    ],
    closing_heading: 'Make Tonight Quiet Again.',
    closing_body:
      'Leave your phone in another room tonight and spend twenty minutes with a book from your bedside stack.',
    author_name: 'Thomas Bergeron',
    author_role: 'Literary Essayist',
    author_bio:
      'Essayist and bookshop curator celebrating independent voices, slow evenings, and timeless prose.',
    author_avatar_url: thomasAvatar,
    is_featured: false,
    published_at: '2026-05-12T09:30:00.000Z',
  },
  {
    id: '40000000-0000-4000-8000-000000000005',
    slug: 'reading-rendezvous-exploring-literary',
    title: 'Reading Rendezvous Exploring Literary',
    excerpt:
      'Notes from independent book clubs and weekend reading gatherings.',
    category: 'Reading Culture',
    read_time_minutes: 5,
    cover_image_url: readingRendezvousImg,
    inset_image_url: pageTurnerImg,
    content_intro:
      'Reading feels solitary in the moment, yet its finest rewards multiply when shared across a table with fellow readers.\n\nAcross our three Bokify reading rooms, weekend gatherings spark lively debate over unforgettable endings, unreliable narrators, and hidden motifs.',
    callout_quote:
      'Every reader finishes a slightly different book—and hearing another perspective reveals chapters you missed.',
    section_heading: 'Starting a Small Monthly Book Circle.',
    section_body:
      'The best book clubs stay intimate: four to eight readers, rotating short literary picks, and zero pressure to finish if life gets busy.',
    highlights: [
      'Pick diverse voices under 320 pages for lively discussion',
      'Pair poetry collections with contemporary fiction',
      'Bring one favorite passage to read aloud',
      'Host at a sunlit neighborhood café or reading room',
    ],
    closing_heading: 'Join the Conversation.',
    closing_body:
      'Stop by Rock Hill Village or Bokify Midtown this month for our open Sunday afternoon reading circle.',
    author_name: 'Justine Millet',
    author_role: 'Novelist & Host',
    author_bio:
      'Fiction writer and community book-club host championing debut storytellers and thoughtful reader dialogue.',
    author_avatar_url: justineAvatar,
    is_featured: false,
    published_at: '2026-04-18T14:00:00.000Z',
  },
  {
    id: '40000000-0000-4000-8000-000000000006',
    slug: 'expanding-novel-connections-together',
    title: 'Expanding Novel Connections Together',
    excerpt:
      'How thoughtful cover craft and typography shape a reader’s first impression.',
    category: 'Book Craft',
    read_time_minutes: 4,
    cover_image_url: aboutReaderImg,
    inset_image_url: aboutFlatlayImg,
    content_intro:
      'Before a reader turns page one, typography, cloth texture, and jacket illustration quietly whisper what kind of journey awaits inside.\n\nAt Bokify Publishing, we treat bookmaking as tactile architecture—balancing archival cream stock with durable Smyth-sewn bindings.',
    callout_quote:
      'Great book design never competes with the prose; it builds a welcoming threshold into the story.',
    section_heading: 'Craft Details Readers Notice Immediately.',
    section_body:
      'From generous outer margins that rest your thumbs comfortably to matte linen spines that age gracefully on a shelf, physical craft elevates every read.',
    highlights: [
      'Archival acid-free cream paper for gentle contrast',
      'Balanced serif typography for effortless flow',
      'Smyth-sewn bindings that open flat on a desk',
      'Blind-debossed cloth motifs built to last decades',
    ],
    closing_heading: 'Hold a Well-Made Book.',
    closing_body:
      'Explore our Art & Design and Hardcover editions in the Shop to feel the difference craftsmanship makes.',
    author_name: 'Simon Chevallier',
    author_role: 'Editorial Director',
    author_bio:
      'Author and editorial director overseeing Bokify’s hardcover print standards and cover curation.',
    author_avatar_url: simonAvatar,
    is_featured: false,
    published_at: '2026-04-02T08:00:00.000Z',
  },
  {
    id: '40000000-0000-4000-8000-000000000007',
    slug: 'words-unleashed-the-power-of-words',
    title: 'Words Unleashed the Power of Words',
    excerpt:
      'Why quiet poetry collections remain essential companions in fast-moving times.',
    category: 'Author Stories',
    read_time_minutes: 4,
    cover_image_url: wordsUnleashedImg,
    inset_image_url: eveningDeskImg,
    content_intro:
      'Poetry compresses entire seasons of memory into twelve luminous lines. Unlike plot-driven thrillers, a slender volume of verse invites you to pause, breathe, and read a stanza twice.\n\nThat slowness is precisely why poetry sales continue to flourish among new generations of readers.',
    callout_quote:
      'Silence between lines carries just as much meaning as the words printed on the page.',
    section_heading: 'Reading Poetry Without Overthinking.',
    section_body:
      'Approach a poem like music rather than a riddle. Notice rhythm, breath, and a single striking image before analyzing anything.',
    highlights: [
      'Read one poem aloud each morning',
      'Keep a slim paperback collection in your bag',
      'Explore translated voices from around the world',
      'Gift poetry to mark milestones and quiet transitions',
    ],
    closing_heading: 'Listen to Silence.',
    closing_body:
      'Browse our Poetry & Prose shelf to discover voices that reward unhurried reading.',
    author_name: 'Suzanne den Broek',
    author_role: 'Senior Literary Editor',
    author_bio:
      'Contemporary novelist and book curator exploring slow reading rituals, independent publishing, and tactile book design.',
    author_avatar_url: suzanneAvatar,
    is_featured: false,
    published_at: '2026-03-25T10:00:00.000Z',
  },
]
