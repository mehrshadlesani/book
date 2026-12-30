export type CategoryId = 'fiction' | 'poetry' | 'ideas' | 'science' | 'history' | 'lives';

export type CoverTheme =
  | 'forest'
  | 'linen'
  | 'rust'
  | 'midnight'
  | 'ochre'
  | 'slate'
  | 'plum'
  | 'ink';

export interface Book {
  slug: string;
  title: string;
  author: string;
  /** Year of first publication, or of composition where that is the meaningful date. */
  year: number;
  /** True when scholarship only dates the work approximately (rendered as "c."). */
  circa?: boolean;
  language: string;
  region: string;
  category: CategoryId;
  cover: CoverTheme;
  blurb: string;
  note: string;
}

export interface Category {
  id: CategoryId;
  label: string;
  blurb: string;
}

export interface Shelf {
  id: string;
  title: string;
  description: string;
  slugs: string[];
}

export const categories: Category[] = [
  { id: 'fiction', label: 'Fiction', blurb: 'Novels and novellas that still repay a reread.' },
  { id: 'poetry', label: 'Poetry', blurb: 'Long poems, sequences, and collections worth hearing aloud.' },
  { id: 'ideas', label: 'Ideas', blurb: 'Essays and arguments that changed how a question is put.' },
  { id: 'science', label: 'Science & Nature', blurb: 'Close looking at the living and the physical world.' },
  { id: 'history', label: 'History', blurb: 'Accounts of how things came to be the way they are.' },
  { id: 'lives', label: 'Memoir & Letters', blurb: 'First-person records: diaries, recollections, correspondence.' },
];

export const books: Book[] = [
  // Fiction
  {
    slug: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    year: 1925,
    language: 'English',
    region: 'United States',
    category: 'fiction',
    cover: 'midnight',
    blurb:
      'A self-made millionaire throws parties every weekend and waits for one guest who never comes. Nick Carraway watches the whole glittering arrangement come apart.',
    note: 'The shortest great American novel about longing, and still the finest lesson in how little a narrator can be trusted.',
  },
  {
    slug: 'mrs-dalloway',
    title: 'Mrs Dalloway',
    author: 'Virginia Woolf',
    year: 1925,
    language: 'English',
    region: 'United Kingdom',
    category: 'fiction',
    cover: 'linen',
    blurb:
      'One June day in London, a society hostess buys flowers for a party while, across the city, a war veteran’s day moves toward a very different end.',
    note: 'A novel built out of weather, memory, and the sound of Big Ben. Read it for how Woolf makes a single day feel like a whole life.',
  },
  {
    slug: 'the-stranger',
    title: 'The Stranger',
    author: 'Albert Camus',
    year: 1942,
    language: 'French',
    region: 'France / Algeria',
    category: 'fiction',
    cover: 'ochre',
    blurb:
      'Meursault goes to his mother’s funeral, then to the beach, then to a murder — and reports it all in the same flat, unhurried voice.',
    note: 'Less a story about a murder than about what happens when a man refuses to perform feelings he does not have.',
  },
  {
    slug: 'things-fall-apart',
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    year: 1958,
    language: 'English',
    region: 'Nigeria',
    category: 'fiction',
    cover: 'rust',
    blurb:
      'Okonkwo builds a hard-won place in his Igbo village, only to find his world pressed from two sides: old customs and new arrivals.',
    note: 'The novel that answered a century of books about Africa written from outside it. Clear, swift, and quietly devastating.',
  },
  {
    slug: 'one-hundred-years-of-solitude',
    title: 'One Hundred Years of Solitude',
    author: 'Gabriel García Márquez',
    year: 1967,
    language: 'Spanish',
    region: 'Colombia',
    category: 'fiction',
    cover: 'ochre',
    blurb:
      'Seven generations of the Buendía family build, repeat, and bury themselves in the invented town of Macondo, where the miraculous and the ordinary share a kitchen table.',
    note: 'Dense, funny, and impossible to summarise. The first fifty pages are the price; the remaining three hundred are the reward.',
  },
  {
    slug: 'the-blind-owl',
    title: 'The Blind Owl',
    author: 'Sadegh Hedayat',
    year: 1937,
    language: 'Persian',
    region: 'Iran',
    category: 'fiction',
    cover: 'ink',
    blurb:
      'An unnamed painter in a shuttered room tells a story about a woman, a vase, and a cypress tree — and then the story starts again.',
    note: 'A fever dream of a novella, written in a Persian stripped to its bones. Few books this short leave the room so dark.',
  },
  {
    slug: 'beloved',
    title: 'Beloved',
    author: 'Toni Morrison',
    year: 1987,
    language: 'English',
    region: 'United States',
    category: 'fiction',
    cover: 'rust',
    blurb:
      'Sethe, who escaped slavery, has made a home on the edge of Cincinnati — until the daughter she lost returns to the doorstep, grown and hungry for the past.',
    note: 'Morrison writes memory as something with a body. The hardest book on this shelf, and one of the most necessary.',
  },
  {
    slug: 'the-remains-of-the-day',
    title: 'The Remains of the Day',
    author: 'Kazuo Ishiguro',
    year: 1989,
    language: 'English',
    region: 'United Kingdom',
    category: 'fiction',
    cover: 'linen',
    blurb:
      'Stevens, a butler long past his profession’s prime, takes a motoring holiday and rehearses the moments he cannot bring himself to name.',
    note: 'An entire life told through what a very polite man leaves out. Best read twice.',
  },
  {
    slug: 'stoner',
    title: 'Stoner',
    author: 'John Williams',
    year: 1965,
    language: 'English',
    region: 'United States',
    category: 'fiction',
    cover: 'forest',
    blurb:
      'A Missouri farm boy becomes a literature professor, marries badly, earns little, and refuses to give up the classroom.',
    note: 'A quiet novel that people press into each other’s hands. Its case for ordinary integrity needs no exclamation marks.',
  },
  {
    slug: 'the-old-man-and-the-sea',
    title: 'The Old Man and the Sea',
    author: 'Ernest Hemingway',
    year: 1952,
    language: 'English',
    region: 'Cuba / United States',
    category: 'fiction',
    cover: 'midnight',
    blurb:
      'An aging fisherman goes further out than usual, hooks a giant marlin, and finds himself in for a long conversation with the sea.',
    note: 'Late Hemingway, pared down to the bone. A short book about losing gracefully that never once says so.',
  },
  {
    slug: 'the-metamorphosis',
    title: 'The Metamorphosis',
    author: 'Franz Kafka',
    year: 1915,
    language: 'German',
    region: 'Prague',
    category: 'fiction',
    cover: 'slate',
    blurb:
      'A travelling salesman wakes up as an insect, and his first worry is missing the morning train.',
    note: 'The funniest sad book about family debt. Kafka’s joke — that the household adjusts — is the part that still stings.',
  },
  {
    slug: 'season-of-migration-to-the-north',
    title: 'Season of Migration to the North',
    author: 'Tayeb Salih',
    year: 1966,
    language: 'Arabic',
    region: 'Sudan',
    category: 'fiction',
    cover: 'plum',
    blurb:
      'A student comes home to his Nile village and finds a stranger among the farmers — a man whose years in London have left the village unmade for him.',
    note: 'A compact account of colonial education turning on itself, told with a desert’s sense of proportion.',
  },

  // Poetry
  {
    slug: 'the-waste-land',
    title: 'The Waste Land',
    author: 'T. S. Eliot',
    year: 1922,
    language: 'English',
    region: 'United Kingdom / United States',
    category: 'poetry',
    cover: 'ink',
    blurb:
      'Five movements of broken voices in a post-war Europe: a fortune-teller, a typist, a pub, a thunderbolt.',
    note: 'The poem that made fragmentation a method. Read it aloud; the music does half the work.',
  },
  {
    slug: 'leaves-of-grass',
    title: 'Leaves of Grass',
    author: 'Walt Whitman',
    year: 1855,
    language: 'English',
    region: 'United States',
    category: 'poetry',
    cover: 'forest',
    blurb:
      'A long, wandering catalogue of America in the first person — rivers, barbers, battles, and the poet himself, in the open.',
    note: 'Whitman’s democratic yawp. Not a book to finish; a companion to leave on the table.',
  },
  {
    slug: 'conference-of-the-birds',
    title: 'The Conference of the Birds',
    author: 'Attar of Nishapur',
    year: 1177,
    circa: true,
    language: 'Persian',
    region: 'Iran',
    category: 'poetry',
    cover: 'rust',
    blurb:
      'The birds of the world gather to search for a king, and a hoopoe explains, through parables, how long and how strange the road will be.',
    note: 'A Sufi masterpiece that doubles as a joke about meetings: the birds discover the king was among them all along.',
  },
  {
    slug: 'twenty-love-poems-and-a-song-of-despair',
    title: 'Twenty Love Poems and a Song of Despair',
    author: 'Pablo Neruda',
    year: 1924,
    language: 'Spanish',
    region: 'Chile',
    category: 'poetry',
    cover: 'rust',
    blurb:
      'Twenty short love poems and one closing song of heartbreak, all written while Neruda was in his twenties.',
    note: 'Romantic without being sweet; Neruda’s images — wet, earthy, nocturnal — still feel botheringly precise.',
  },
  {
    slug: 'ariel',
    title: 'Ariel',
    author: 'Sylvia Plath',
    year: 1965,
    language: 'English',
    region: 'United States / United Kingdom',
    category: 'poetry',
    cover: 'plum',
    blurb:
      'The poems Plath wrote in the last year of her life, collected afterwards under the title of one of them.',
    note: 'Its power is in rhythm and nerve. Read “Daddy” and “Lady Lazarus” slowly and listen for the hooves.',
  },
  {
    slug: 'the-divine-comedy',
    title: 'The Divine Comedy',
    author: 'Dante Alighieri',
    year: 1321,
    language: 'Italian',
    region: 'Italy',
    category: 'poetry',
    cover: 'midnight',
    blurb:
      'A guided tour of the afterlife: hell’s funnel, purgatory’s mountain, and paradise’s shrinking circles — one pilgrim and three guides.',
    note: 'Start with the Inferno, in a translation whose English you would happily read aloud. Many stop there. That is allowed.',
  },
  {
    slug: 'duino-elegies',
    title: 'Duino Elegies',
    author: 'Rainer Maria Rilke',
    year: 1923,
    language: 'German',
    region: 'Austria',
    category: 'poetry',
    cover: 'slate',
    blurb:
      'Ten long poems on angels, death, and the difficulty of loving; begun in a castle on the Adriatic and finished in a tower in Switzerland.',
    note: 'Rilke’s great poem of address. Bring a translation whose voice you trust, and read the First Elegy twice before anything else.',
  },
  {
    slug: 'songs-of-innocence-and-of-experience',
    title: 'Songs of Innocence and of Experience',
    author: 'William Blake',
    year: 1794,
    language: 'English',
    region: 'United Kingdom',
    category: 'poetry',
    cover: 'linen',
    blurb:
      'Paired poems about the same world seen from two sides: chimney sweepers, lambs, tigers, nurses, and the very different songs children hear.',
    note: 'Read “The Tyger” once and you know it for life. The whole book is that poem, thirty times over, with a swing in its step.',
  },

  // Ideas
  {
    slug: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    year: 180,
    circa: true,
    language: 'Greek',
    region: 'Rome',
    category: 'ideas',
    cover: 'forest',
    blurb:
      'A Roman emperor’s private notes to himself on duty, temper, and the shortness of the day.',
    note: 'Not a treatise but a commonplace book — a reminder to keep a self. Read a few pages at a time.',
  },
  {
    slug: 'the-essays-montaigne',
    title: 'The Essays',
    author: 'Michel de Montaigne',
    year: 1580,
    language: 'French',
    region: 'France',
    category: 'ideas',
    cover: 'slate',
    blurb:
      'A country gentleman turns his attention on himself — thumbs, friendship, cannibals, sleep — and finds the world there.',
    note: 'The original thinking-out-loud, with four hundred years of authority behind it. Start with “On Idleness”.',
  },
  {
    slug: 'walden',
    title: 'Walden',
    author: 'Henry David Thoreau',
    year: 1854,
    language: 'English',
    region: 'United States',
    category: 'ideas',
    cover: 'forest',
    blurb:
      'Two years in a cabin by a pond, recorded in detail: bean rows, ant wars, ice, and what a person actually needs.',
    note: 'Skip the sermon, keep the eye. Thoreau is best when he is measuring something.',
  },
  {
    slug: 'the-myth-of-sisyphus',
    title: 'The Myth of Sisyphus',
    author: 'Albert Camus',
    year: 1942,
    language: 'French',
    region: 'France',
    category: 'ideas',
    cover: 'ochre',
    blurb:
      'Camus asks whether life can be worth living once you stop assuming it has a plan — and finds an answer in an old punishment.',
    note: 'The famous last line is not a shrug; read the argument before you quote it.',
  },
  {
    slug: 'a-room-of-ones-own',
    title: 'A Room of One’s Own',
    author: 'Virginia Woolf',
    year: 1929,
    language: 'English',
    region: 'United Kingdom',
    category: 'ideas',
    cover: 'linen',
    blurb:
      'From two lectures on women and fiction, Woolf builds an argument about money, privacy, and the rooms where books get written.',
    note: 'Still the cleanest account of why material conditions matter to art. Sharp, funny, and furious in its quiet.',
  },
  {
    slug: 'on-liberty',
    title: 'On Liberty',
    author: 'John Stuart Mill',
    year: 1859,
    language: 'English',
    region: 'United Kingdom',
    category: 'ideas',
    cover: 'midnight',
    blurb:
      'Mill makes the case for individual freedom up to the point where it harms others, with special attention to unpopular opinions.',
    note: 'Read the harm principle again every few years; it is doing more work than most people remember.',
  },
  {
    slug: 'the-structure-of-scientific-revolutions',
    title: 'The Structure of Scientific Revolutions',
    author: 'Thomas S. Kuhn',
    year: 1962,
    language: 'English',
    region: 'United States',
    category: 'ideas',
    cover: 'midnight',
    blurb:
      'Kuhn argues that science does not just add facts: in certain moments it swaps one whole world of assumptions for another.',
    note: 'Where “paradigm shift” comes from — and a bracing reminder that normal science has rules most of us never notice.',
  },
  {
    slug: 'the-fire-next-time',
    title: 'The Fire Next Time',
    author: 'James Baldwin',
    year: 1963,
    language: 'English',
    region: 'United States',
    category: 'ideas',
    cover: 'rust',
    blurb:
      'Two letters — one to his nephew, one to the reader — about race, religion, and what it would take to tell the truth.',
    note: 'Baldwin’s sentences are reasons in themselves. The anger is precise, and never aimed where it is easy.',
  },

  // Science & Nature
  {
    slug: 'on-the-origin-of-species',
    title: 'On the Origin of Species',
    author: 'Charles Darwin',
    year: 1859,
    language: 'English',
    region: 'United Kingdom',
    category: 'science',
    cover: 'forest',
    blurb:
      'Darwin lays out, with a gentleman’s patience, the argument that living things change through variation and natural selection.',
    note: 'The argument is older than the evidence was. Read it for the method as much as the conclusion.',
  },
  {
    slug: 'silent-spring',
    title: 'Silent Spring',
    author: 'Rachel Carson',
    year: 1962,
    language: 'English',
    region: 'United States',
    category: 'science',
    cover: 'forest',
    blurb:
      'Carson traces how a single pesticide travels through water, soil, birds, and bodies — and makes the case for asking before spraying.',
    note: 'The book that gave modern environmentalism its method, and its voice. Its fable of a poisoned town still reads cold.',
  },
  {
    slug: 'the-sea-around-us',
    title: 'The Sea Around Us',
    author: 'Rachel Carson',
    year: 1951,
    language: 'English',
    region: 'United States',
    category: 'science',
    cover: 'midnight',
    blurb:
      'The story of the ocean — its birth, its floor, its tides and currents — told as natural history by a writer with a novelist’s ear.',
    note: 'Carson’s sea is not a backdrop; it is a character with moods and a memory. The chapter on the deep sea is astonishing.',
  },
  {
    slug: 'a-sand-county-almanac',
    title: 'A Sand County Almanac',
    author: 'Aldo Leopold',
    year: 1949,
    language: 'English',
    region: 'United States',
    category: 'science',
    cover: 'forest',
    blurb:
      'Twelve months of watching one worn-out Wisconsin farm: a skunk, a thickening oak, a river changing its mind.',
    note: 'Where the land ethic is stated, and where it is lived. Read it in whatever month you happen to be in.',
  },
  {
    slug: 'the-peregrine',
    title: 'The Peregrine',
    author: 'J. A. Baker',
    year: 1967,
    language: 'English',
    region: 'United Kingdom',
    category: 'science',
    cover: 'linen',
    blurb:
      'One man, a few Essex winters, and a pair of peregrine falcons he follows until the watching becomes the book.',
    note: 'An obsessive’s diary, and some of the most exact prose ever written about a bird. English nature writing’s strangest treasure.',
  },
  {
    slug: 'cosmos',
    title: 'Cosmos',
    author: 'Carl Sagan',
    year: 1980,
    language: 'English',
    region: 'United States',
    category: 'science',
    cover: 'midnight',
    blurb:
      'A tour of the universe and the people who looked up: ancient astronomers, wayward stars, and the long argument between wonder and fear.',
    note: 'Sagan’s gift is proportion: he makes being small feel like a privilege. Still the friendliest door into astronomy.',
  },
  {
    slug: 'the-immortal-life-of-henrietta-lacks',
    title: 'The Immortal Life of Henrietta Lacks',
    author: 'Rebecca Skloot',
    year: 2010,
    language: 'English',
    region: 'United States',
    category: 'science',
    cover: 'ochre',
    blurb:
      'Henrietta Lacks’s cells have been used in research for decades; her family did not know until much later. Skloot follows both histories.',
    note: 'A science book that is really about consent, race, and who gets a seat at the table. Hard to put down; harder to forget.',
  },

  // History
  {
    slug: 'the-histories',
    title: 'The Histories',
    author: 'Herodotus',
    year: -430,
    circa: true,
    language: 'Greek',
    region: 'Greece',
    category: 'history',
    cover: 'linen',
    blurb:
      'Herodotus asks why people fight — Persians, Greeks, Egyptians, Scythians — and reports everything else he hears along the way.',
    note: 'The first history is also the first travel book. Read it in small helpings; the digressions are the point.',
  },
  {
    slug: 'history-of-the-peloponnesian-war',
    title: 'History of the Peloponnesian War',
    author: 'Thucydides',
    year: -400,
    circa: true,
    language: 'Greek',
    region: 'Athens',
    category: 'history',
    cover: 'midnight',
    blurb:
      'An Athenian general writes the wars between Athens and Sparta — and turns the siege of cities into a study of human nature under pressure.',
    note: 'The Melian Dialogue and the plague at Athens are two of the coldest pages in ancient literature. Read them standing.',
  },
  {
    slug: 'the-decline-and-fall-of-the-roman-empire',
    title: 'The Decline and Fall of the Roman Empire',
    author: 'Edward Gibbon',
    year: 1776,
    language: 'English',
    region: 'United Kingdom',
    category: 'history',
    cover: 'slate',
    blurb:
      'Gibbon’s vast account of Rome’s long unmaking — from the Antonines to the ruins and the popes — written with unapologetic style.',
    note: 'Nobody reads all six volumes; everyone quotes them. The first volume is still the best place to start.',
  },
  {
    slug: 'the-guns-of-august',
    title: 'The Guns of August',
    author: 'Barbara W. Tuchman',
    year: 1962,
    language: 'English',
    region: 'United States',
    category: 'history',
    cover: 'rust',
    blurb:
      'The first month of the First World War, week by week: how armies, trains, and misread telegrams carried a continent off the cliff.',
    note: 'A master class in narrative history — and in how plans outlive the reasons for them.',
  },
  {
    slug: 'the-making-of-the-english-working-class',
    title: 'The Making of the English Working Class',
    author: 'E. P. Thompson',
    year: 1963,
    language: 'English',
    region: 'United Kingdom',
    category: 'history',
    cover: 'forest',
    blurb:
      'Thompson recovers the lives, chapels, and riots of English workers around 1800 and argues that a class is something people make, not something handed to them.',
    note: 'Long, tough, and worth it. The preface’s promise to rescue the past from “the enormous condescension of posterity” is a sentence to carry around.',
  },
  {
    slug: 'the-wretched-of-the-earth',
    title: 'The Wretched of the Earth',
    author: 'Frantz Fanon',
    year: 1961,
    language: 'French',
    region: 'Martinique / Algeria',
    category: 'history',
    cover: 'rust',
    blurb:
      'A psychiatrist and revolutionary writes about colonial violence, national culture, and what happens on the day after independence.',
    note: 'Read it as a diagnosis, not a manual. The chapter on colonial medicine and the body is as sharp as anything in the book.',
  },
  {
    slug: 'the-silk-roads',
    title: 'The Silk Roads',
    author: 'Peter Frankopan',
    year: 2015,
    language: 'English',
    region: 'United Kingdom',
    category: 'history',
    cover: 'ochre',
    blurb:
      'A world history written from the middle of the map: the roads, empires, and resources of Central Asia as the hinge of centuries.',
    note: 'A brisk corrective to histories that stop at the Mediterranean. Best enjoyed as a set of doors to walk through.',
  },

  // Memoir & Letters
  {
    slug: 'the-diary-of-a-young-girl',
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    year: 1947,
    language: 'Dutch',
    region: 'Germany / Netherlands',
    category: 'lives',
    cover: 'linen',
    blurb:
      'The diary of a Jewish girl hiding with her family in an Amsterdam warehouse, kept with wit, impatience, and an unbroken eye for other people.',
    note: 'Read it for the voice: forensic, funny, impatient with everyone. The afterword is heavy because the pages before it are so alive.',
  },
  {
    slug: 'night',
    title: 'Night',
    author: 'Elie Wiesel',
    year: 1956,
    language: 'French (written in Yiddish)',
    region: 'Romania',
    category: 'lives',
    cover: 'ink',
    blurb:
      'A teenager and his father are taken from Sighet to Auschwitz and Buchenwald; the book is a hundred-odd pages of what was seen.',
    note: 'Sparse on purpose. It tells you what happened and refuses to make you comfortable.',
  },
  {
    slug: 'letters-to-a-young-poet',
    title: 'Letters to a Young Poet',
    author: 'Rainer Maria Rilke',
    year: 1929,
    language: 'German',
    region: 'Austria',
    category: 'lives',
    cover: 'slate',
    blurb:
      'Ten letters to a cadet who wanted to write, about solitude, patience, and not asking others to approve of your work.',
    note: 'A small book to return to when your own draft feels foolish. “Live the questions now” is in here, in context.',
  },
  {
    slug: 'the-autobiography-of-malcolm-x',
    title: 'The Autobiography of Malcolm X',
    author: 'Malcolm X & Alex Haley',
    year: 1965,
    language: 'English',
    region: 'United States',
    category: 'lives',
    cover: 'rust',
    blurb:
      'From Lansing to Harlem to Mecca, told as a series of awakenings — as remembered in long conversations with Alex Haley.',
    note: 'Whatever you think you know of him, the book is more alive, more restless, and more self-critical than the legend.',
  },
  {
    slug: 'i-know-why-the-caged-bird-sings',
    title: 'I Know Why the Caged Bird Sings',
    author: 'Maya Angelou',
    year: 1969,
    language: 'English',
    region: 'United States',
    category: 'lives',
    cover: 'ochre',
    blurb:
      'Angelou’s childhood in the American South: her grandmother’s store, a silent year, a library card, and the slow return of her own voice.',
    note: 'A memoir that reads like a novel and trusts the reader to sit with the hard parts.',
  },
  {
    slug: 'the-diving-bell-and-the-butterfly',
    title: 'The Diving-Bell and the Butterfly',
    author: 'Jean-Dominique Bauby',
    year: 1997,
    language: 'French',
    region: 'France',
    category: 'lives',
    cover: 'midnight',
    blurb:
      'After a stroke leaves him able to move only one eyelid, an editor dictates a short book, one letter at a time, about the world inside a still body.',
    note: 'Astonishing for its tone: funny, precise, and too busy imagining things to be self-pitying. Read it in one sitting.',
  },
  {
    slug: 'a-moveable-feast',
    title: 'A Moveable Feast',
    author: 'Ernest Hemingway',
    year: 1964,
    language: 'English',
    region: 'United States',
    category: 'lives',
    cover: 'linen',
    blurb:
      'Hemingway’s Paris in the twenties: cold garrets, café work, borrowed books, Scott Fitzgerald, and the discipline of writing one true sentence.',
    note: 'Posthumous and perhaps embellished, but the best description we have of how a young writer makes a day.',
  },
];

export const shelves: Shelf[] = [
  {
    id: 'starting-points',
    title: 'Starting points',
    description: 'Four short books that open doors. If you only read one book from Quire, start here.',
    slugs: ['the-great-gatsby', 'the-remains-of-the-day', 'the-stranger', 'the-old-man-and-the-sea'],
  },
  {
    id: 'short-books-long-echoes',
    title: 'Short books, long echoes',
    description: 'Novellas and slim volumes you can finish in an evening — and will still be thinking about next week.',
    slugs: ['the-metamorphosis', 'the-blind-owl', 'the-diving-bell-and-the-butterfly', 'letters-to-a-young-poet'],
  },
  {
    id: 'the-natural-world',
    title: 'The natural world',
    description: 'Field notes, tides, and one very patient man watching a falcon.',
    slugs: ['silent-spring', 'the-sea-around-us', 'a-sand-county-almanac', 'the-peregrine'],
  },
];

export const featuredSlug = 'the-remains-of-the-day';
