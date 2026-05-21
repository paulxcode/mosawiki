import type { Article, Block } from '../types';
import { COMMON_WORDS, buildTimelineClue, buildSubdomainClue, buildFactChipsClue } from '../data/clues';

export function redactText(text: string): string {
  return text.replace(/\S+/g, (word) => {
    const cleanWord = word.toLowerCase().replace(/[^a-z]/g, '');
    if (COMMON_WORDS.has(cleanWord)) {
      return word;
    }
    return '████';
  });
}

export function splitIntoBlocks(content: string, blockCount: number = 8): string[] {
  const paragraphs = content.split(/\n\n+/).filter(p => p.trim().length > 80);
  const blocks: string[] = [];
  const usedIndices = new Set<number>();

  if (paragraphs.length >= blockCount) {
    const step = Math.max(1, Math.floor(paragraphs.length / blockCount));
    let idx = 0;
    while (blocks.length < blockCount && idx < paragraphs.length) {
      const para = paragraphs[idx].trim();
      if (para.length > 80 && !usedIndices.has(idx)) {
        blocks.push(para);
        usedIndices.add(idx);
      }
      idx += step;
      if (idx >= paragraphs.length && blocks.length < blockCount) {
        idx = blocks.length;
      }
    }
  }

  if (blocks.length < blockCount) {
    const sentences = content.match(/[^.!?]+[.!?]+\s*/g) || [content];
    let currentBlock = '';
    let blockStart = 0;
    const targetSize = Math.ceil(content.length / blockCount);

    for (let i = 0; i < sentences.length && blocks.length < blockCount; i++) {
      currentBlock += sentences[i];

      if (currentBlock.length >= targetSize || i === sentences.length - 1) {
        const trimmed = currentBlock.trim();

        let isDuplicate = false;
        for (const existing of blocks) {
          if (isDuplicateBlock(trimmed, existing)) {
            isDuplicate = true;
            break;
          }
        }

        if (!isDuplicate && trimmed.length > 80) {
          blocks.push(trimmed);
        } else if (blocks.length < blockCount && trimmed.length > 40) {
          blocks.push(trimmed);
        }

        currentBlock = '';
      }
    }
  }

  while (blocks.length < blockCount) {
    const idx = blocks.length;
    const chunkSize = Math.ceil(content.length / blockCount);
    const start = idx * chunkSize;
    const end = Math.min(start + chunkSize, content.length);
    let chunk = content.slice(start, end).trim();

    if (chunk.length < 50 && blocks.length > 0) {
      chunk = blocks[blocks.length - 1] + ' ' + chunk;
    }

    let isDuplicate = false;
    for (let i = 0; i < blocks.length; i++) {
      if (isDuplicateBlock(chunk, blocks[i])) {
        isDuplicate = true;
        break;
      }
    }

    if (!isDuplicate) {
      blocks.push(chunk);
    } else {
      const padded = chunk.padEnd(150, ' ');
      blocks.push(padded);
    }
  }

  return blocks.slice(0, blockCount);
}

function isDuplicateBlock(a: string, b: string): boolean {
  const wordsA = new Set(a.toLowerCase().split(/\s+/).filter(w => w.length > 4));
  const wordsB = new Set(b.toLowerCase().split(/\s+/).filter(w => w.length > 4));

  if (wordsA.size === 0 || wordsB.size === 0) return a === b;

  let matches = 0;
  for (const word of wordsA) {
    if (wordsB.has(word)) matches++;
  }

  const overlap = matches / Math.max(wordsA.size, wordsB.size);
  return overlap > 0.5;
}

export function createBlocks(article: Article): Block[] {
  const textBlocks = splitIntoBlocks(article.content, 5);
  const clueBlocks = createClueBlocks(article);

  const blocks: Block[] = [...textBlocks, ...clueBlocks].map((text, index) => ({
    id: index,
    text: typeof text === 'string' ? text : text.text,
    revealed: false,
    ...(typeof text === 'string' ? {} : { isClue: true, clueType: text.clueType }),
  }));

  if (article.imageUrl) {
    blocks.push({
      id: 8,
      text: 'Image',
      revealed: false,
      isImage: true,
      imageUrl: article.imageUrl,
    });
  }

  return blocks;
}

function createClueBlocks(article: Article): Array<{ text: string; clueType: 'timeline' | 'subdomain' | 'facts' }> {
  return [
    { text: buildTimelineClue(article), clueType: 'timeline' },
    { text: buildSubdomainClue(article), clueType: 'subdomain' },
    { text: buildFactChipsClue(article), clueType: 'facts' },
  ];
}



export function getDailyArticleIndex(articles: Article[]): number {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  return seed % articles.length;
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export function fuzzyMatch(word: string, guess: string, maxDistance: number = 2): boolean {
  const cleanWord = word.toLowerCase().replace(/[^a-z]/g, '');
  const cleanGuess = guess.toLowerCase().replace(/[^a-z]/g, '');

  if (cleanWord === cleanGuess) return true;

  if (cleanWord.length <= 3 || cleanGuess.length <= 3) {
    return cleanWord === cleanGuess;
  }

  if (Math.abs(cleanWord.length - cleanGuess.length) > maxDistance) return false;
  return levenshteinDistance(cleanWord, cleanGuess) <= maxDistance;
}

export function checkWordInText(text: string, guess: string, maxDistance: number = 2): number {
  const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
  let count = 0;
  for (const word of words) {
    if (fuzzyMatch(word, guess, maxDistance)) count++;
  }
  return count;
}
