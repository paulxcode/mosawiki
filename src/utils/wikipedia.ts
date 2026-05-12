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
    const encodedTitle = encodeURIComponent(title.replace(/ /g, '_'));
    const htmlUrl = `https://en.wikipedia.org/wiki/${encodedTitle}`;
    
    const response = await fetch(htmlUrl);
    if (!response.ok) return undefined;

    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    const mainContent = doc.querySelector('#mw-content-text');
    if (!mainContent) return undefined;

    const images = mainContent.querySelectorAll('img');
    const validImages: { url: string; width: number; height: number }[] = [];

    for (const img of images) {
      const src = img.src || img.getAttribute('data-src');
      if (!src) continue;

      const width = parseInt(img.getAttribute('width') || '0', 10) || 0;
      const height = parseInt(img.getAttribute('height') || '0', 10) || 0;

      const thumbMatch = src.match(/thumb\/([a-z0-9.]+)\//i);
      if (thumbMatch) {
        const actualUrl = src.replace(/\/thumb\/([a-z0-9.]+)\/.*$/i, '');
        validImages.push({ url: actualUrl, width, height });
      } else if (!src.includes('/upload/')) {
        validImages.push({ url: src, width, height });
      }
    }

    for (const img of validImages) {
      if (isValidArticleImage(img.url, img.width, img.height)) {
        return img.url;
      }
    }

    const allImgTags = doc.querySelectorAll('img');
    for (const img of allImgTags) {
      const src = img.src || img.getAttribute('data-src');
      if (!src) continue;
      
      const width = parseInt(img.getAttribute('width') || '0', 10) || 0;
      const height = parseInt(img.getAttribute('height') || '0', 10) || 0;
      
      if (isValidArticleImage(src, Math.max(width, 600), Math.max(height, 400))) {
        return src;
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

    // Don't try to fetch article images from HTML content due to CORS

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
  const text = `${title} ${extract}`.toLowerCase();

  const geographyIndicators = ['river', 'mountain', 'ocean', 'sea', 'lake', 'continent', 'island', 'region', 'country', 'city', 'located', 'capital', 'climate', 'rainforest', 'desert', 'glacier'];
  const scienceIndicators = ['atom', 'molecule', 'DNA', 'RNA', 'cell', 'mitochondria', 'evolution', 'photosynthesis', 'quantum', 'physics', 'chemistry', 'biology', 'genetics', 'species', 'organism'];
  const historyIndicators = ['war', 'battle', 'revolution', 'empire', 'dynasty', 'ancient', 'medieval', 'century', 'ruled', 'conquered', 'independence', 'colonized'];
  const artsIndicators = ['painting', 'painter', 'sculpture', 'composer', 'symphony', 'opera', 'novel', 'poet', 'writer', 'artist', 'museum', 'artwork'];
  const politicsIndicators = ['president', 'prime minister', 'king', 'queen', 'emperor', 'government', 'election', 'parliament', 'political', 'democracy', 'monarch'];
  const technologyIndicators = ['software', 'algorithm', 'programming', 'computer', 'internet', 'AI', 'artificial intelligence', 'digital', 'technology', 'cryptocurrency', 'bitcoin'];

  if (geographyIndicators.some(word => text.includes(word))) return 'geography';
  if (scienceIndicators.some(word => text.includes(word))) return 'science';
  if (historyIndicators.some(word => text.includes(word))) return 'history';
  if (artsIndicators.some(word => text.includes(word))) return 'arts';
  if (technologyIndicators.some(word => text.includes(word))) return 'technology';
  if (politicsIndicators.some(word => text.includes(word))) return 'politics';
  if (text.includes('born') || text.includes('died')) return 'biography';

  return 'general';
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