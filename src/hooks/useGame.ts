import { useState, useCallback, useEffect } from 'react';
import type { Article, GameState } from '../types';
import { fetchWikipediaArticle, getDailyTitles, getDailyArticleIndex } from '../utils/wikipedia';
import {
  MAX_WORD_GUESSES,
  MAX_TITLE_GUESSES,
  INITIAL_VISIBLE_BLOCKS,
  MAX_VISIBLE_BLOCKS,
  BLOCKS_PER_CORRECT_GUESS,
} from '../types';
import { createBlocks } from '../utils/gameLogic';
import { INITIAL_REVEALED_WORDS } from '../utils/config';

interface GameStatus {
  isLoading: boolean;
  error: string | null;
  restoredFromCookie: boolean;
  restoredGaveUp: boolean;
}

interface DailyPuzzleCookie {
  dateKey: string;
  completed: boolean;
  gaveUp: boolean;
}

const INITIAL_STATE: GameState = {
  article: null,
  blocks: [],
  visibleBlockCount: INITIAL_VISIBLE_BLOCKS,
  maxVisibleBlocks: MAX_VISIBLE_BLOCKS,
  wordGuessCount: 0,
  titleGuessCount: 0,
  isComplete: false,
  revealedWords: [],
  guessHistory: [],
  startTime: 0,
  endTime: null,
};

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

const DAILY_PUZZLE_COOKIE = 'mosaic_daily_puzzle';

function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function readCookie(name: string): string | null {
  const encodedName = encodeURIComponent(name);
  const cookies = document.cookie ? document.cookie.split('; ') : [];

  for (const cookie of cookies) {
    const [rawKey, ...rest] = cookie.split('=');
    if (rawKey === encodedName) {
      return decodeURIComponent(rest.join('='));
    }
  }

  return null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  const encodedName = encodeURIComponent(name);
  const encodedValue = encodeURIComponent(value);
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${encodedName}=${encodedValue}; max-age=${maxAgeSeconds}; path=/; SameSite=Lax${secure}`;
}

function readDailyPuzzleCookie(dateKey: string): DailyPuzzleCookie | null {
  const raw = readCookie(DAILY_PUZZLE_COOKIE);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as DailyPuzzleCookie;
    if (parsed.dateKey !== dateKey) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeDailyPuzzleCookie(payload: DailyPuzzleCookie): void {
  writeCookie(DAILY_PUZZLE_COOKIE, JSON.stringify(payload), 7 * 24 * 60 * 60);
}

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function deterministicShuffle<T>(items: T[], seedKey: string): T[] {
  return [...items]
    .map((item, index) => ({
      item,
      score: hashString(`${seedKey}:${index}:${JSON.stringify(item)}`),
    }))
    .sort((a, b) => a.score - b.score)
    .map(({ item }) => item);
}

function interleaveParagraphAndClue<T extends { isClue?: boolean }>(items: T[]): T[] {
  const paragraphs = items.filter((item) => !item.isClue);
  const clues = items.filter((item) => item.isClue);
  const ordered: T[] = [];

  let p = 0;
  let c = 0;

  while (p < paragraphs.length && c < clues.length) {
    ordered.push(paragraphs[p++]);
    ordered.push(clues[c++]);
  }

  while (p < paragraphs.length) ordered.push(paragraphs[p++]);
  while (c < clues.length) ordered.push(clues[c++]);

  return ordered;
}

function getRandomWordsFromContent(content: string, count: number = 4, seedKey: string): string[] {
  const words = content.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const nonCommonWords = words.filter(w => !COMMON_WORDS.has(w));
  const uniqueWords = [...new Set(nonCommonWords)];

  const shuffled = deterministicShuffle(uniqueWords, `${seedKey}:words`);
  return shuffled.slice(0, count);
}

function getAllWordsFromContent(content: string): string[] {
  const words = content.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const nonCommonWords = words.filter(w => !COMMON_WORDS.has(w));
  return [...new Set(nonCommonWords)];
}

export function useGame() {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const [status, setStatus] = useState<GameStatus>({
    isLoading: true,
    error: null,
    restoredFromCookie: false,
    restoredGaveUp: false,
  });

  const loadDailyArticle = useCallback(async () => {
    setStatus({
      isLoading: true,
      error: null,
      restoredFromCookie: false,
      restoredGaveUp: false,
    });

    try {
      const today = new Date();
      const dateKey = getDateKey(today);
      const titles = getDailyTitles(today);
      const articleIndex = getDailyArticleIndex(titles, today);
      const title = titles[articleIndex];
      const dailySeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
      const dailyCookie = readDailyPuzzleCookie(dateKey);

      // Debug: uncomment for server-side testing only
      // console.log('📅 Date:', today.toLocaleDateString());
      // console.log('🔢 Seed:', today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate());
      // console.log('📍 Index:', articleIndex, 'of', titles.length);
      // console.log('🎯 Title at index:', title);

      const article = await fetchWikipediaArticle(title);

      if (!article) {
        setStatus({
          isLoading: false,
          error: 'Failed to load article. Please try again.',
          restoredFromCookie: false,
          restoredGaveUp: false,
        });
        return;
      }

      const blocks = createBlocks(article);

      const totalTextBlocks = blocks.filter(b => !b.isImage).length;
      const puzzleSeedKey = `${dailySeed}:${article.title.toLowerCase()}`;
      const initialRevealedWords = getRandomWordsFromContent(article.content, INITIAL_REVEALED_WORDS, puzzleSeedKey);
      // console.log(`[Mosaic] Initial revealed words: ${initialRevealedWords.join(', ')}`);
      // console.log(`[Mosaic] Text blocks: ${totalTextBlocks}, Image block: ${blocks.some(b => b.isImage)}`);

      // console.log(`[Mosaic] Article "${article.title}" loaded, content length: ${article.content.length}`);
      // console.log(`[Mosaic] Content preview: ${article.content.substring(0, 200)}...`);
      // console.log(`[Mosaic] Created ${blocks.length} blocks`);
      // blocks.forEach((b, i) => console.log(`[Mosaic] Block ${i}: ${b.text.substring(0, 50)}... (isImage: ${b.isImage})`));

      const imageBlockIndex = blocks.findIndex(b => b.isImage);
      let shuffledBlocks: typeof blocks;

      if (imageBlockIndex !== -1) {
        const imageBlock = blocks[imageBlockIndex];
        const otherBlocks = blocks.filter((_, i) => i !== imageBlockIndex);

        const shuffledOther = interleaveParagraphAndClue(deterministicShuffle(otherBlocks, `${puzzleSeedKey}:blocks`))
          .map((block, i) => ({ ...block, id: i }));

        shuffledBlocks = [...shuffledOther, { ...imageBlock, id: otherBlocks.length }];
      } else {
        shuffledBlocks = interleaveParagraphAndClue(deterministicShuffle(blocks, `${puzzleSeedKey}:blocks`))
          .map((block, i) => ({ ...block, id: i }));
      }

      const textBlockCount = shuffledBlocks.filter(b => !b.isImage).length;
      const initialVisibleCount = Math.min(3, textBlockCount);

      const baseState: GameState = {
        ...INITIAL_STATE,
        article,
        blocks: shuffledBlocks,
        startTime: Date.now(),
        revealedWords: initialRevealedWords,
        visibleBlockCount: Math.min(3, textBlockCount),
        maxVisibleBlocks: textBlockCount,
      };

      if (dailyCookie?.completed) {
        const allWords = getAllWordsFromContent(article.content);
        setState({
          ...baseState,
          isComplete: true,
          endTime: Date.now(),
          visibleBlockCount: textBlockCount,
          wordGuessCount: dailyCookie.gaveUp ? MAX_WORD_GUESSES : baseState.wordGuessCount,
          revealedWords: allWords,
        });
        setStatus({
          isLoading: false,
          error: null,
          restoredFromCookie: true,
          restoredGaveUp: dailyCookie.gaveUp,
        });
      } else {
        setState(baseState);
        setStatus({
          isLoading: false,
          error: null,
          restoredFromCookie: false,
          restoredGaveUp: false,
        });
      }

      // console.log(`[Mosaic] Today's article: "${article.title}"`);

    } catch (error) {
      console.error('Error loading article:', error);
      setStatus({
        isLoading: false,
        error: 'Failed to load article. Please try again.',
        restoredFromCookie: false,
        restoredGaveUp: false,
      });
    }
  }, []);

  const checkGuess = useCallback((guess: string, visibleBlockText?: string): { found: boolean; count: number } => {
    if (state.isComplete || !state.article) {
      return { found: false, count: 0 };
    }

    const textBlockCount = state.blocks.filter(b => !b.isImage).length;
    const allBlocksRevealed = state.visibleBlockCount >= textBlockCount;

    if (state.wordGuessCount >= MAX_WORD_GUESSES || allBlocksRevealed) {
      return { found: false, count: 0 };
    }

    const normalizedGuess = guess.toLowerCase().trim();

    let count = 0;
    let found = false;

    if (visibleBlockText) {
      const words = visibleBlockText.toLowerCase().match(/\b[a-z]+\b/g) || [];
      for (const word of words) {
        if (word === normalizedGuess) count++;
      }
      found = count > 0;
    }

    setState((prev) => {
      const totalTextBlocks = prev.blocks.filter(b => !b.isImage).length;
      const newWordCount = prev.wordGuessCount + 1;
      const newVisibleCount = Math.min(
        prev.visibleBlockCount + 1,
        totalTextBlocks
      );
      const allRevealed = newVisibleCount >= totalTextBlocks;

      return {
        ...prev,
        wordGuessCount: allRevealed ? MAX_WORD_GUESSES : newWordCount,
        visibleBlockCount: newVisibleCount,
        guessHistory: [...prev.guessHistory, { word: guess, found, isTitle: false }],
        revealedWords: found
          ? [...prev.revealedWords, normalizedGuess]
          : prev.revealedWords,
      };
    });

    return { found, count };
  }, [state.isComplete, state.article, state.wordGuessCount, state.revealedWords]);

const checkTitle = useCallback((title: string): boolean => {
    if (!state.article) return false;
    if (state.titleGuessCount >= MAX_TITLE_GUESSES) return false;

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) return false;

    const normalizedTitle = trimmedTitle.toLowerCase();
    const normalizedAnswer = state.article.title.toLowerCase();

    const exactMatch = normalizedTitle === normalizedAnswer;
    const partialMatch = normalizedTitle.includes(normalizedAnswer) || normalizedAnswer.includes(normalizedTitle);
    
    let fuzzyMatched = false;
    if (normalizedTitle.length >= 8 && normalizedAnswer.length >= 8) {
      fuzzyMatched = fuzzyMatch(normalizedTitle, normalizedAnswer, 1);
    }

    const isCorrect = exactMatch || (partialMatch && normalizedTitle.length >= normalizedAnswer.length - 2) || fuzzyMatched;

    setState((prev) => {
      const newTitleCount = prev.titleGuessCount + 1;

      return {
        ...prev,
        titleGuessCount: newTitleCount,
        guessHistory: [...prev.guessHistory, { word: title, found: isCorrect, isTitle: true }],
      };
    });

    if (isCorrect) {
      setState((prev) => {
        const textBlockCount = prev.blocks.filter(b => !b.isImage).length;
        const allWords = getAllWordsFromContent(prev.article?.content || '');
        writeDailyPuzzleCookie({
          dateKey: getDateKey(new Date()),
          completed: true,
          gaveUp: false,
        });
        
        return {
          ...prev,
          isComplete: true,
          endTime: Date.now(),
          visibleBlockCount: textBlockCount,
          revealedWords: allWords,
        };
      });
    }

    return isCorrect;
  }, [state.article, state.titleGuessCount]);

  const canGuessWord = state.wordGuessCount < MAX_WORD_GUESSES && !state.isComplete;
  const canGuessTitle = state.titleGuessCount < MAX_TITLE_GUESSES && !state.isComplete;

  const getElapsedTime = useCallback((): number => {
    if (state.startTime === 0) return 0;
    const end = state.endTime || Date.now();
    return end - state.startTime;
  }, [state.startTime, state.endTime]);

  const giveUp = useCallback(() => {
    if (state.isComplete || !state.article) return;
    
    const textBlockCount = state.blocks.filter(b => !b.isImage).length;
    const allWords = getAllWordsFromContent(state.article.content);
    
    writeDailyPuzzleCookie({
      dateKey: getDateKey(new Date()),
      completed: true,
      gaveUp: true,
    });

    setState((prev) => ({
      ...prev,
      isComplete: true,
      endTime: Date.now(),
      visibleBlockCount: textBlockCount,
      wordGuessCount: MAX_WORD_GUESSES,
      revealedWords: allWords,
    }));
  }, [state.isComplete, state.article, state.blocks]);

  useEffect(() => {
    loadDailyArticle();
  }, [loadDailyArticle]);

  return {
    ...state,
    ...status,
    startGame: loadDailyArticle,
    checkGuess,
    checkTitle,
    giveUp,
    getElapsedTime,
    canGuessWord,
    canGuessTitle,
    wordGuessesLeft: MAX_WORD_GUESSES - state.wordGuessCount,
    titleGuessesLeft: MAX_TITLE_GUESSES - state.titleGuessCount,
  };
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

function fuzzyMatch(word: string, guess: string, maxDistance: number = 2): boolean {
  const cleanWord = word.toLowerCase().replace(/[^a-z]/g, '');
  const cleanGuess = guess.toLowerCase().replace(/[^a-z]/g, '');
  if (cleanWord === cleanGuess) return true;
  if (cleanWord.length <= 3 || cleanGuess.length <= 3) return false;
  if (Math.abs(cleanWord.length - cleanGuess.length) > maxDistance) return false;
  return levenshteinDistance(cleanWord, cleanGuess) <= maxDistance;
}

function checkWordInText(text: string, guess: string, maxDistance: number = 2): number {
  const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
  let count = 0;
  for (const word of words) {
    if (word === guess) count++;
  }
  return count;
}
