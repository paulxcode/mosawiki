export interface Article {
  title: string;
  content: string;
  category: 'geography' | 'science' | 'history' | 'arts' | 'politics' | 'technology' | 'biography' | 'general';
  imageUrl?: string;
}

export interface Block {
  id: number;
  text: string;
  revealed: boolean;
  isImage?: boolean;
  imageUrl?: string;
  isClue?: boolean;
  clueType?: 'timeline' | 'subdomain' | 'facts';
}

export interface GuessHistoryItem {
  word: string;
  found: boolean;
  isTitle: boolean;
}

export interface GameState {
  article: Article | null;
  blocks: Block[];
  visibleBlockCount: number;
  maxVisibleBlocks: number;
  wordGuessCount: number;
  titleGuessCount: number;
  isComplete: boolean;
  revealedWords: string[];
  guessHistory: GuessHistoryItem[];
  startTime: number;
  endTime: number | null;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export const MAX_WORD_GUESSES = 6;
export const MAX_TITLE_GUESSES = 6;
export const INITIAL_VISIBLE_BLOCKS = 3;
export const MAX_VISIBLE_BLOCKS = 9;
export const BLOCKS_PER_CORRECT_GUESS = 1;
