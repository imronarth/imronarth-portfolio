import { parseBlocks, readingTime, type Block } from '@/lib/markdown';
import azureSso from './azure-sso';
import biddingEngine from './bidding-engine';
import dockerNginx from './docker-nginx';
import laravelPerformance from './laravel-performance';
import reactNativePortfolio from './react-native-portfolio';
import telemetry from './telemetry';

export type Article = {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  icon: string;
  readTime: string;
  blocks: Block[];
};

export const articles: Article[] = [azureSso, laravelPerformance, biddingEngine, telemetry, dockerNginx, reactNativePortfolio]
  .map(({ body, ...meta }) => ({ ...meta, readTime: readingTime(body), blocks: parseBlocks(body) }))
  .sort((a, b) => b.date.localeCompare(a.date));

export const articleBySlug = (slug: string) => articles.find((article) => article.slug === slug);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// "2026-10-27" -> "27 October 2026", without depending on the device's locale data
export const formatDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};
