import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GAMES_REGISTRY, getGameBySlug } from '@/data/gamesRegistry';
import { GAME_GUIDES } from '@/data/gameGuides';
import { GameShell } from '@/components/GameShell';

export function generateStaticParams() {
  return GAMES_REGISTRY.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return { title: 'Game Not Found' };

  return {
    title: `${game.title} — Play Free Online Brain Game | Gamerkie Present`,
    description: `${game.tagline} Play ${game.title} free in your browser with full controls, strategy guide, and FAQ.`,
    openGraph: {
      title: `${game.title} — Gamerkie Present Brain Arena`,
      description: game.tagline,
      type: 'website',
    },
  };
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();

  const guide = GAME_GUIDES[slug];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        name: game.title,
        description: game.tagline,
        genre: [game.categoryLabel, 'Brain Training', 'Puzzle'],
        playMode: 'SinglePlayer',
        applicationCategory: 'Game',
        operatingSystem: 'Web Browser',
        publisher: { '@type': 'Organization', name: 'Gamerkie Present' },
      },
      ...(guide
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: guide.faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GameShell game={game} guide={guide} />
    </>
  );
}
