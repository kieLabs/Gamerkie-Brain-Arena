import type { MetadataRoute } from 'next';
import { GAMES_REGISTRY } from '@/data/gamesRegistry';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.gamerkie.com';
  const now = new Date();

  const staticPages = ['', '/about/', '/privacy-policy/', '/terms/', '/contact/'].map((p) => ({
    url: `${siteUrl}${p}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1.0 : 0.6,
  }));

  const gamePages = GAMES_REGISTRY.map((g) => ({
    url: `${siteUrl}/games/${g.slug}/`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  return [...staticPages, ...gamePages];
}
