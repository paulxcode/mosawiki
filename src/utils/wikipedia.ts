import type { Article } from '../types';

const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php';
const CACHE_KEY_PREFIX = 'mosaic_article_';
const TITLES_CACHE_KEY = 'mosaic_titles_cache';
const TITLES_DATE_KEY = 'mosaic_titles_date';

const VITAL_ARTICLE_TITLES = [
  'Albert Einstein', 'Paris', 'World War II', 'Coffee', 'Democracy',
  'Leonardo da Vinci', 'Great Wall of China', 'Internet', 'Jazz', 'French Revolution',
  'Python (programming language)', 'Mars', 'Shakespeare', 'Mount Everest', 'Radio',
  'Buddhism', 'Mitochondria', 'Great Depression', 'Tennis', 'Renaissance',
  'Sun', 'DNA', 'Moon landing', 'Olympic Games', 'Climate change',
  'Quantum mechanics', 'Black hole', 'Photosynthesis', 'Evolution', 'Bitcoin',
  'Artificial intelligence', 'Sahara', 'Amazon rainforest', 'Antarctica',
  'Plate tectonics', 'Classical music', 'Film industry', 'Renewable energy',
  'Human rights', 'Urban planning', 'Sustainability',
  'World War I', 'Amazon River', 'Mount Kilimanjaro',
  'African Elephant', 'Great Barrier Reef', 'Napoleon',
  'Mozart', 'Abraham Lincoln', 'Cleopatra', 'Nelson Mandela', 'Marie Curie',
];

function isValidArticleImage(url: string, width: number, height: number): boolean {
  const lower = url.toLowerCase();

  if (!url) return false;

  const badPatterns = [
    '/wiki/', '/wikimedia/', '/the_wiki', '/wiki_logo', '/logo.',
    '.svg', '/icon', 'icon.', '/WIKI/', '_logo', 'logo_',
    '/shared/', '/Avatar', '/default', '/OOjs_UI_icon',
    'Applause.svg', 'Transparent', 'portal', '/extensions/',
    'Nuvola', 'Crystal_Clear', 'Gnome', 'Silk', 'Crystal',
    'wikibooks', 'wiktionary', 'wikisource', 'wikiversity',
    'wikiquote', 'wikinews', 'wikisource', 'special',
    '.gif', '.webp',
  ];

  for (const pattern of badPatterns) {
    if (lower.includes(pattern.toLowerCase())) return false;
  }

  if (width < 400 || height < 200) return false;

  const aspectRatio = width / height;
  if (aspectRatio < 0.3 || aspectRatio > 6) return false;

  return true;
}

async function fetchArticleImageFromContent(title: string): Promise<string | undefined> {
  try {
    const imageListParams = new URLSearchParams({
      action: 'query',
      format: 'json',
      titles: title,
      prop: 'images',
      imlimit: 'max',
      origin: '*',
    });

    const imageListResponse = await fetch(`${WIKIPEDIA_API}?${imageListParams}`);
    if (!imageListResponse.ok) return undefined;

    const imageListData = await imageListResponse.json();
    const pages = imageListData.query?.pages;
    if (!pages) return undefined;

    const pageId = Object.keys(pages)[0];
    if (!pageId || pageId === '-1') return undefined;

    const images = pages[pageId]?.images as { title: string }[] | undefined;
    if (!images || images.length === 0) return undefined;

    const candidates = images
      .map((img) => img.title)
      .filter((fileTitle) => /\.(jpg|jpeg|png)$/i.test(fileTitle))
      .slice(0, 30);

    if (candidates.length === 0) return undefined;

    const imageInfoParams = new URLSearchParams({
      action: 'query',
      format: 'json',
      titles: candidates.join('|'),
      prop: 'imageinfo',
      iiprop: 'url|size',
      origin: '*',
    });

    const response = await fetch(`${WIKIPEDIA_API}?${imageInfoParams}`);
    if (!response.ok) return undefined;

    const imageInfoData = await response.json();
    const infoPages = imageInfoData.query?.pages;
    if (!infoPages) return undefined;

    for (const key of Object.keys(infoPages)) {
      const info = infoPages[key]?.imageinfo?.[0];
      if (!info?.url) continue;

      if (isValidArticleImage(info.url, info.width ?? 0, info.height ?? 0)) {
        return info.url;
      }
    }

    return undefined;
  } catch {
    return undefined;
  }
}

export async function fetchWikipediaArticle(title: string): Promise<Article | null> {
  const dateKey = `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}`;
  const cacheKey = `${CACHE_KEY_PREFIX}${title.toLowerCase().replace(/\s+/g, '_')}_${dateKey}`;
  const cached = localStorage.getItem(cacheKey);

  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed.article && parsed.dateKey === dateKey) return parsed.article as Article;
    } catch {
      localStorage.removeItem(cacheKey);
    }
  }

  try {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      titles: title,
      prop: 'extracts|pageimages|info',
      exintro: 'false',
      explaintext: 'true',
      piprop: 'thumbnail|original',
      pithumbsize: '1200',
      inprop: 'url',
      origin: '*',
    });

    const response = await fetch(`${WIKIPEDIA_API}?${params}`);

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const pages = data.query?.pages;

    if (!pages) return null;

    const pageId = Object.keys(pages)[0];

    if (pageId === '-1') return null;

    const page = pages[pageId];
    const extract = page.extract || '';

    let imageUrl: string | undefined = undefined;

    if (page.originalimage?.source && isValidArticleImage(page.originalimage.source, page.originalimage.width, page.originalimage.height)) {
      imageUrl = page.originalimage.source;
    }

    if (!imageUrl && page.thumbnail?.source && isValidArticleImage(page.thumbnail.source, page.thumbnail.width, page.thumbnail.height)) {
      imageUrl = page.thumbnail.source;
    }

    if (!imageUrl) {
      imageUrl = await fetchArticleImageFromContent(page.title || title);
    }

    if (extract.length < 200) return null;

    const article: Article = {
      title: page.title,
      content: extract,
      category: inferCategory(title, extract),
      imageUrl,
    };

    localStorage.setItem(cacheKey, JSON.stringify({ article, timestamp: Date.now(), dateKey }));
    return article;
  } catch (error) {
    return null;
  }
}

function inferCategory(title: string, extract: string): Article['category'] {
  const normalizedTitle = title.toLowerCase();
  const normalizedExtract = extract.toLowerCase();
  const fullText = `${normalizedTitle} ${normalizedExtract}`;
  const titleTokens = getTokenSet(normalizedTitle);
  const textTokens = getTokenSet(fullText);

  const categoryKeywords: Record<Article['category'], string[]> = {
    geography: ['river', 'mountain', 'ocean', 'sea', 'lake', 'continent', 'island', 'region', 'country', 'city', 'capital', 'climate', 'rainforest', 'desert', 'glacier', 'territory', 'border', 'province'],
    science: ['atom', 'molecule', 'dna', 'rna', 'cell', 'mitochondria', 'evolution', 'photosynthesis', 'quantum', 'physics', 'chemistry', 'biology', 'genetics', 'species', 'organism', 'theory'],
    history: ['war', 'battle', 'revolution', 'empire', 'dynasty', 'ancient', 'medieval', 'century', 'ruled', 'conquered', 'independence', 'colonized', 'historical'],
    arts: ['painting', 'painter', 'sculpture', 'composer', 'symphony', 'opera', 'novel', 'poet', 'writer', 'artist', 'museum', 'artwork', 'music', 'film', 'literature'],
    politics: ['president', 'prime minister', 'king', 'queen', 'emperor', 'government', 'election', 'parliament', 'political', 'democracy', 'monarch', 'rights', 'policy'],
    technology: ['software', 'algorithm', 'programming', 'computer', 'internet', 'ai', 'artificial intelligence', 'digital', 'technology', 'cryptocurrency', 'bitcoin', 'machine learning', 'engineering'],
    biography: ['born', 'died', 'life', 'career', 'biography'],
    general: [],
  };

  const categoryTitlePhrases: Record<Article['category'], string[]> = {
    geography: ['mount', 'river', 'reef', 'desert', 'rainforest', 'antarctica', 'sahara'],
    science: ['dna', 'quantum mechanics', 'photosynthesis', 'evolution', 'mitochondria', 'plate tectonics', 'black hole'],
    history: ['world war', 'revolution', 'depression', 'renaissance', 'moon landing'],
    arts: ['jazz', 'classical music', 'film industry', 'shakespeare', 'mozart'],
    politics: ['democracy', 'human rights'],
    technology: ['artificial intelligence', 'python (programming language)', 'internet', 'radio', 'bitcoin', 'renewable energy', 'urban planning'],
    biography: ['albert einstein', 'leonardo da vinci', 'napoleon', 'abraham lincoln', 'cleopatra', 'nelson mandela', 'marie curie'],
    general: [],
  };

  const categories: Article['category'][] = ['geography', 'science', 'history', 'arts', 'politics', 'technology', 'biography'];
  const scores = new Map<Article['category'], number>();
  categories.forEach(category => scores.set(category, 0));

  for (const category of categories) {
    const keywords = categoryKeywords[category];
    let score = 0;

    for (const keyword of keywords) {
      const normalizedKeyword = keyword.toLowerCase();
      const inTitle = hasKeyword(normalizedTitle, normalizedKeyword, titleTokens);
      const inText = hasKeyword(fullText, normalizedKeyword, textTokens);

      if (inTitle) score += 6;
      if (inText) score += 2;
    }

    for (const phrase of categoryTitlePhrases[category]) {
      if (normalizedTitle.includes(phrase)) score += 8;
    }

    scores.set(category, score);
  }

  const sortedScores = categories
    .map(category => ({ category, score: scores.get(category) ?? 0 }))
    .sort((a, b) => b.score - a.score);

  const best = sortedScores[0];
  const second = sortedScores[1];

  if (!best || best.score <= 0) return 'general';
  if (second && best.score - second.score < 2) return 'general';

  return best.category;
}

function getTokenSet(text: string): Set<string> {
  const tokens = text.match(/\b[a-z0-9]+\b/g) ?? [];
  return new Set(tokens);
}

function hasKeyword(text: string, keyword: string, tokenSet: Set<string>): boolean {
  if (keyword.includes(' ')) {
    return text.includes(keyword);
  }

  return tokenSet.has(keyword);
}

const clearAllCache = () => {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key && (key.startsWith(CACHE_KEY_PREFIX) || key === TITLES_CACHE_KEY || key === TITLES_DATE_KEY)) {
      localStorage.removeItem(key);
    }
  }
};

export function getDailyTitles(date: Date): string[] {
  clearAllCache();
  
  const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const cached = localStorage.getItem(TITLES_CACHE_KEY);
  const cachedDate = localStorage.getItem(TITLES_DATE_KEY);

  if (cached && cachedDate === dateKey) {
    try {
      return JSON.parse(cached);
    } catch {
      localStorage.removeItem(TITLES_CACHE_KEY);
    }
  }

  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();

  const shuffled = [...VITAL_ARTICLE_TITLES].sort((a, b) => {
    const hashA = hashString(a + seed.toString());
    const hashB = hashString(b + seed.toString());
    return hashA - hashB;
  });

  localStorage.setItem(TITLES_CACHE_KEY, JSON.stringify(shuffled));
  localStorage.setItem(TITLES_DATE_KEY, dateKey);

  return shuffled;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function getDailyArticleIndex(titles: string[], date: Date): number {
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  return seed % titles.length;
}

export function clearOldCache() {
  const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
  const keysToRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(CACHE_KEY_PREFIX)) {
      try {
        const cached = localStorage.getItem(key);
        if (cached) {
          const { timestamp } = JSON.parse(cached);
          if (timestamp && timestamp < oneWeekAgo) {
            keysToRemove.push(key);
          }
        }
      } catch {
        keysToRemove.push(key);
      }
    }
  }

  keysToRemove.forEach(key => localStorage.removeItem(key));
}

clearOldCache();
