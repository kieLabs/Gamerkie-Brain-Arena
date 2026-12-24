import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us | Gamerkie Present Brain Arena',
  description: 'Learn about Gamerkie Present Brain Arena and our mission to build fast, original browser-based cognitive games.',
};

export default function AboutPage() {
  return (
    <div className="container legal-page">
      <h1>About Gamerkie Present Brain Arena</h1>
      <p>
        Gamerkie Present Brain &amp; Logic Arena is an independent web gaming project dedicated to
        fast, accessible, and genuinely original cognitive puzzles. Every game in our 23-title
        collection is crafted in modern web technologies to run smoothly on smartphones, tablets,
        and desktop browsers without installations or hidden paywalls.
      </p>
      <h2>Our Design Philosophy</h2>
      <ul className="guide-list">
        <li><strong>Performance First:</strong> Lightweight code, vector icons, and synthesized audio ensure rapid loading even on modest mobile networks.</li>
        <li><strong>Original Content:</strong> Every puzzle mechanic, level generator, strategy guide, and FAQ is written from scratch for clarity and educational value.</li>
        <li><strong>Privacy Respecting:</strong> Your scores, XP, and daily streaks remain locally inside your browser without mandatory account sign-ups.</li>
      </ul>
    </div>
  );
}
