import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

import { VITAL_ARTICLE_TITLES } from './src/data/vitalArticles'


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
      console.log('\n🧩 Mosawiki Daily Article:', article);
      console.log('─'.repeat(50));
    },
  };
}

export default defineConfig({
  plugins: [react(), mosaicServerLog()],
})