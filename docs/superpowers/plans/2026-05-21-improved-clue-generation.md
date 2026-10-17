# Improved Clue Generation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move clue generation to a dedicated file and improve subdomain/timeline/fact chip accuracy.

**Architecture:** Create `src/data/clues.ts` with three-tier subdomain, context-aware timeline, and filtered fact chips. Import from `gameLogic.ts` instead of inline functions.

**Tech Stack:** TypeScript, React 19, Vite

---

### Task 1: Create src/data/clues.ts with All Clue Generators

**Files:**
- Create: `src/data/clues.ts`
- Modify: `src/utils/gameLogic.ts` — remove clue functions, import from clues.ts

- [ ] **Step 1: Create the new clues.ts file**

Create `src/data/clues.ts` with the following content. This file contains all three clue generators plus their helpers.

```tsx
import type { Article } from '../types';
import { COUNTRY_ARTICLE_TITLES, ELEMENT_ARTICLE_TITLES } from './vitalArticles';

const COMMON_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
  'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'we', 'they', 'what', 'which', 'who', 'whom', 'whose',
  'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both',
  'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
  'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'also',
  'now', 'here', 'there', 'then', 'once', 'if', 'any', 'about',
  'into', 'through', 'during', 'before', 'after', 'above', 'below',
  'between', 'under', 'again', 'further', 'while', 'up', 'down',
  'out', 'off', 'over', 'because', 'until', 'being',
]);

const NOISE_WORDS = new Set([
  'important', 'various', 'including', 'however', 'therefore',
  'several', 'according', 'following', 'different', 'related',
  'significant', 'numerous', 'particularly', 'typically',
  'approximately', 'essentially', 'frequently', 'primarily',
  'largely', 'commonly', 'generally', 'currently', 'recently',
  'originally', 'eventually', 'ultimately', 'traditionally',
  'previously', 'initially', 'subsequently', 'considered',
  'regarded', 'known', 'established', 'developed', 'produced',
  'created', 'formed', 'became', 'remains', 'continues',
  'throughout', 'including', 'covering', 'spanning', 'ranging',
  'consists', 'contains', 'comprises', 'features', 'includes',
  'widespread', 'extensive', 'substantial', 'considerable',
  'virtually', 'nearly', 'almost', 'roughly', 'approximately',
]);

// ── Tier 1: Exact title → subdomain ──
const SUBDOMAIN_MAP: Record<string, string> = {
  Paris: 'European capital',
  'Albert Einstein': 'Theoretical physicist',
  'World War II': 'Global conflict',
  'World War I': 'Global conflict',
  'French Revolution': 'Historical upheaval',
  'Leonardo da Vinci': 'Renaissance polymath',
  'Great Wall of China': 'Historical landmark',
  Internet: 'Global network',
  Jazz: 'Music genre',
  Coffee: 'Beverage',
  Democracy: 'Political system',
  Basketball: 'Sport / Team game',
  Tennis: 'Sport / Racquet sport',
  'Pyramid (buildings)': 'Ancient structure',
  'Solar System': 'Celestial bodies',
  Gravity: 'Physical law',
  'Black hole': 'Astronomical object',
  Photosynthesis: 'Biological process',
  Evolution: 'Biological theory',
  DNA: 'Molecule / Genetics',
  'Big Bang': 'Cosmological theory',
  'Classical music': 'Music genre',
  'Film industry': 'Entertainment industry',
  'Moon landing': 'Space exploration event',
  'Great Depression': 'Economic crisis',
  Renaissance: 'Historical period',
  'Climate change': 'Environmental phenomenon',
  'Plate tectonics': 'Geological theory',
  'Quantum mechanics': 'Physics theory',
  'Artificial intelligence': 'Technology field',
  Shakespeare: 'Playwright / Literature',
  Mars: 'Planet / Solar system',
  'Mount Everest': 'Mountain / Geography',
  Sahara: 'Desert / Geography',
  'Antarctica': 'Continent / Geography',
  'Amazon rainforest': 'Forest / Ecosystem',
  'Great Barrier Reef': 'Coral reef / Marine',
  Bitcoin: 'Cryptocurrency',
  'Periodic table': 'Chemistry reference',
  'Python (programming language)': 'Programming language',
  Mitochondria: 'Organelle / Biology',
  Sustainability: 'Environmental concept',
  'Urban planning': 'City design',
  'Renewable energy': 'Energy source',
  'Human rights': 'Legal / Ethical concept',
  Napoleon: 'Emperor / Military leader',
  Mozart: 'Composer / Classical music',
  'Abraham Lincoln': 'US President',
  Cleopatra: 'Ancient Egyptian ruler',
  'Nelson Mandela': 'Anti-apartheid leader',
  'Marie Curie': 'Physicist / Chemist',
  'African Elephant': 'Large mammal',
};

// ── Tier 2: Title pattern → subdomain ──
interface SubdomainPattern {
  pattern: RegExp;
  label: string;
}

const SUBDOMAIN_PATTERNS: SubdomainPattern[] = [
  { pattern: /river|nile|mississippi|amazon/i, label: 'Waterway / Geography' },
  { pattern: /\bwar\b/i, label: 'Conflict / History' },
  { pattern: /empire/i, label: 'Historical empire' },
  { pattern: /\b(?:music|jazz|blues|reggae|rock|pop|hip hop)\b/i, label: 'Music genre / Culture' },
  { pattern: /mountain|volcano|himalayas|alps|andes|kilimanjaro|fuji/i, label: 'Landform / Geography' },
  { pattern: /revolution/i, label: 'Historical upheaval' },
  { pattern: /ocean|sea|reef|pacific|atlantic|mediterranean/i, label: 'Ocean / Geography' },
  { pattern: /painting|sculpture|artist|picasso|vangogh|monet|rembrandt/i, label: 'Visual art' },
  { pattern: /football|soccer|basketball|baseball|rugby|cricket|tennis|golf|boxing|swimming|skiing|surfing|cycling|gymnastics/i, label: 'Sport' },
  { pattern: /dna|cell|mitochondria|evolution|photosynthesis|protein|enzyme|genetics|bacteria|virus/i, label: 'Science / Biology' },
  { pattern: /atom|molecule|quantum|physics|gravity|electromagnetism|nuclear|radioactive/i, label: 'Science / Physics' },
  { pattern: /capitalism|socialism|communism|democracy/i, label: 'Political ideology / System' },
  { pattern: /festival|holiday|christmas|easter|halloween/i, label: 'Cultural event' },
  { pattern: /\bking\b|\bqueen\b|\bemperor\b|\bpresident\b|\bprime minister\b/i, label: 'Head of state / Ruler' },
  { pattern: /\b(?:dog|cat|horse|elephant|lion|tiger|bear|wolf|whale|dolphin|shark|eagle|penguin|panda|kangaroo|chimpanzee|gorilla|zebra|giraffe|octopus|snake|crocodile|hippopotamus|rhinoceros|cheetah|koala)\b/i, label: 'Animal / Wildlife' },
  { pattern: /chocolate|coffee|tea|wine|beer|pizza|hamburger|sushi|pasta|bread|cheese|rice|sugar|salt|olive oil|ice cream|whisky|vodka/i, label: 'Food / Drink' },
  { pattern: /\b(?:computer|smartphone|internet|robot|ai|artificial intelligence|software|algorithm|programming|video game|cryptocurrency|bitcoin)\b/i, label: 'Technology / Computing' },
  { pattern: /sun|moon|earth|mars|jupiter|saturn|venus|mercury|neptune|uranus|pluto|planet|galaxy|star|asteroid|comet/i, label: 'Astronomy / Space' },
  { pattern: /castle|cathedral|mosque|temple|pyramid|colosseum|stonehenge|taj mahal|machu picchu|eiffel|statue of liberty/i, label: 'Landmark / Architecture' },
  { pattern: /shakespeare|harry potter|star wars|lord of the rings|batman|superman|spider-man|simpsons|friends|game of thrones|godfather|pulp fiction|matrix|titanic|jurassic park|star trek|doctor who|james bond/i, label: 'Film / Literature / Pop culture' },
  { pattern: /beatles|elvis|michael jackson|madonna|beyoncé|taylor swift|eminem|rolling stones|led zeppelin|pink floyd|nirvana|queen|metallica|bob dylan|frank sinatra|elton john/i, label: 'Musician / Band' },
  { pattern: /airplane|automobile|spacecraft|satellite|submarine|helicopter|train|ship|bicycle|motorcycle/i, label: 'Vehicle / Transport' },
  { pattern: /electricity|telephone|television|radio|printing press|steam engine|light bulb|penicillin|vaccine|x-ray|telescope|microscope|compass|clock|laser|email|social media/i, label: 'Invention / Technology' },
  { pattern: /drug|medicine|hospital|disease|surgery|vaccine|antibiotic/i, label: 'Medicine / Health' },
  { pattern: /religion|christianity|islam|judaism|hinduism|buddhism|church|bible|quran/i, label: 'Religion / Belief system' },
];

function matchSubdomainPattern(title: string): string | null {
  for (const { pattern, label } of SUBDOMAIN_PATTERNS) {
    if (pattern.test(title)) return label;
  }
  return null;
}

function getCategorySubdomain(category: Article['category']): string {
  switch (category) {
    case 'geography': return 'Place / region';
    case 'science': return 'Scientific concept';
    case 'history': return 'Historical topic';
    case 'arts': return 'Arts / culture';
    case 'technology': return 'Technology';
    case 'politics': return 'Political topic';
    case 'biography': return 'Person';
    default: return 'General topic';
  }
}

function getCountrySubdomain(title: string): string | null {
  const normalized = title.toLowerCase().trim();
  const countrySet = new Set(COUNTRY_ARTICLE_TITLES.map((c) => c.toLowerCase()));
  return countrySet.has(normalized) ? 'Country / Nation' : null;
}

function getElementSubdomain(title: string): string | null {
  const normalized = title.toLowerCase().trim();
  const elementSet = new Set(ELEMENT_ARTICLE_TITLES.map((e) => e.toLowerCase()));
  return elementSet.has(normalized) ? 'Chemical element' : null;
}

export function buildSubdomainClue(article: Article): string {
  const title = article.title;

  const exactMatch = SUBDOMAIN_MAP[title];
  if (exactMatch) return `Subdomain\n${exactMatch}`;

  const countryMatch = getCountrySubdomain(title);
  if (countryMatch) return `Subdomain\n${countryMatch}`;

  const elementMatch = getElementSubdomain(title);
  if (elementMatch) return `Subdomain\n${elementMatch}`;

  const patternMatch = matchSubdomainPattern(title);
  if (patternMatch) return `Subdomain\n${patternMatch}`;

  return `Subdomain\n${getCategorySubdomain(article.category)}`;
}

export function buildTimelineClue(article: Article): string {
  const normalizedTitle = article.title.toLowerCase();
  const elementSet = new Set(ELEMENT_ARTICLE_TITLES.map((item) => item.toLowerCase()));

  if (elementSet.has(normalizedTitle)) {
    const atomicNumberMatch = article.content.match(/atomic number\s+(\d{1,3})/i);
    const symbolMatch = article.content.match(/symbol\s+([A-Z][a-z]?)/);
    const groupMatch = article.content.match(/group\s+([0-9]{1,2}|[IVX]+)/i);

    const clues = [
      atomicNumberMatch ? `• Atomic number: ${atomicNumberMatch[1]}` : '• Atomic number appears in the text',
      symbolMatch ? `• Symbol: ${symbolMatch[1]}` : '• Chemical symbol appears in the text',
      groupMatch ? `• Periodic group: ${groupMatch[1]}` : '• Periodic-table placement is relevant',
    ];

    return `Element profile\n${clues.join('\n')}`;
  }

  const yearMatches = Array.from(article.content.matchAll(/\b(1[0-9]{3}|20[0-9]{2})\b/g) || []);
  const uniqueYears = [...new Set(yearMatches.map((m) => m[0]))]
    .sort((a, b) => Number(a) - Number(b));

  if (uniqueYears.length > 0) {
    const lines = uniqueYears.slice(0, 4).map((year) => {
      const contextMatch = article.content.match(
        new RegExp(`[^.]{0,60}\\b${year}\\b[^.]{0,60}\\.`, 'i')
      );
      if (contextMatch) {
        const context = contextMatch[0].replace(/\s+/g, ' ').trim();
        return `• ${year}: ${context.length > 80 ? context.substring(0, 77) + '...' : context}`;
      }
      return `• ${year}`;
    });

    return `Timeline\n${lines.join('\n')}`;
  }

  const centuryMatch = article.content.match(/\b(1[0-9]{2}|20[0-9])th century\b/i);
  if (centuryMatch) {
    return `Timeline\n• ${centuryMatch[0]}`;
  }

  const decadeMatch = Array.from(
    new Set(article.content.match(/\b(1[0-9]{2}0s|20[0-9]{2}s)\b/g) || [])
  ).slice(0, 3);

  if (decadeMatch.length > 0) {
    return `Timeline\n${decadeMatch.map((d) => `• ${d}`).join('\n')}`;
  }

  return 'Timeline\n• Historical moments appear across this topic\n• Look for time-based clues in the text';
}

export function buildFactChipsClue(article: Article): string {
  const words = (article.content.toLowerCase().match(/\b[a-z]{5,}\b/g) || [])
    .filter((w) => !COMMON_WORDS.has(w))
    .filter((w) => !NOISE_WORDS.has(w));

  const titleTokens = new Set(
    (article.title.toLowerCase().match(/\b[a-z]{3,}\b/g) || []).map((token) => token.trim())
  );

  const counts = new Map<string, number>();
  for (const word of words) {
    if (titleTokens.has(word)) continue;
    if (word.length > 14) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }

  const chips = [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word]) => word);

  if (chips.length > 0) {
    return `Fact chips\n${chips.map((chip) => `#${chip}`).join('  ')}`;
  }

  const fallbackWords = (article.content.toLowerCase().match(/\b[a-z]{6,}\b/g) || [])
    .filter((w) => !COMMON_WORDS.has(w))
    .filter((w) => !NOISE_WORDS.has(w))
    .filter((w) => !titleTokens.has(w));

  const uniqueFallback = [...new Set(fallbackWords)].slice(0, 6);

  if (uniqueFallback.length > 0) {
    return `Fact chips\n${uniqueFallback.map((chip) => `#${chip}`).join('  ')}`;
  }

  return 'Fact chips\n#context  #topic  #related  #notable  #global  #reference';
}
```

- [ ] **Step 2: Update gameLogic.ts to import from clues.ts**

In `src/utils/gameLogic.ts`:
1. Remove the imports of `COUNTRY_ARTICLE_TITLES` and `ELEMENT_ARTICLE_TITLES` (line 2)
2. Add import: `import { buildTimelineClue, buildSubdomainClue, buildFactChipsClue } from '../data/clues';`
3. Remove the entire `createClueBlocks`, `buildTimelineClue`, `buildSubdomainClue`, `buildFactChipsClue`, and `COMMON_WORDS` definitions
4. Replace `createClueBlocks` in the file with a call to the new imports. In `createBlocks`, replace the call to local `createClueBlocks` with importing and calling the three functions directly. Actually, simpler: just move the `createClueBlocks` function body to use the imported functions.

The `createBlocks` function should stay the same but the helper functions it calls come from clues.ts. Specifically, replace the local `createClueBlocks` function with:

```tsx
import { buildTimelineClue, buildSubdomainClue, buildFactChipsClue } from '../data/clues';
```

And change the `createClueBlocks` function to:
```tsx
function createClueBlocks(article: Article): Array<{ text: string; clueType: 'timeline' | 'subdomain' | 'facts' }> {
  return [
    { text: buildTimelineClue(article), clueType: 'timeline' },
    { text: buildSubdomainClue(article), clueType: 'subdomain' },
    { text: buildFactChipsClue(article), clueType: 'facts' },
  ];
}
```

Also remove the `COMMON_WORDS` constant declaration from gameLogic.ts since it's now in clues.ts.

- [ ] **Step 3: Verify build**

```bash
npm run build
```

- [ ] **Step 4: Commit**

```bash
git add src/data/clues.ts src/utils/gameLogic.ts
git commit -m "feat: create dedicated clues.ts with improved subdomain/timeline/fact chips"
```

---

### Task 2: Final Verification

- [ ] **Step 1: Run lint and full build**

```bash
npm run lint
npm run build
```
