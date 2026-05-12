import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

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

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function getDailyArticle(): string {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const shuffled = [...VITAL_ARTICLE_TITLES].sort((a, b) => {
    const hashA = hashString(a + seed.toString());
    const hashB = hashString(b + seed.toString());
    return hashA - hashB;
  });
  const index = seed % shuffled.length;
  console.log('\n📅 Date:', today.toLocaleDateString());
  console.log('🔢 Seed:', seed);
  console.log('📍 Index:', index, 'of', shuffled.length);
  console.log('🎯 Title at index:', shuffled[index]);
  return shuffled[index];
}

function mosaicServerLog(): Plugin {
  return {
    name: 'mosaic-server-log',
    configureServer() {
      const article = getDailyArticle();
      console.log('\n🧩 Mosaic Daily Article:', article);
      console.log('─'.repeat(50));
    },
  };
}

export default defineConfig({
  plugins: [react(), mosaicServerLog()],
})