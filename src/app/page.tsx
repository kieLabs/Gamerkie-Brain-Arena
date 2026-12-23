import React from 'react';
import { HomePortal } from '@/components/HomePortal';

const HOME_FAQS = [
  {
    q: 'Are all 23 brain games completely free to play without registration?',
    a: 'Yes. Every logic puzzle, memory trainer, math challenge, and reflex game on Gamerkie Present Brain Arena is 100% free to play directly inside your web browser. You do not need to create an account, install an app, or submit personal information.',
  },
  {
    q: 'How are my high scores, Brain XP, and daily streaks saved?',
    a: 'Your personal best scores, cumulative Brain XP, level rank, and daily workout streaks are stored privately inside your device browser using standard localStorage. Clearing your browser site data will reset local progress.',
  },
  {
    q: 'Do these games work smoothly on budget Android phones and older laptops?',
    a: 'Yes. Every game is built with lightweight HTML5, pure SVG icons, and procedural Web Audio synthesis instead of heavy video or third-party engines. Each game loads on demand so pages open rapidly without lagging or freezing.',
  },
  {
    q: 'How does the Daily 3-Game Brain Workout choose puzzles?',
    a: 'Each calendar day, the portal deterministically selects a fresh set of three games across the catalog so you can complete a balanced 5-to-10-minute cognitive warm-up without deciding where to start.',
  },
  {
    q: 'Can students, adults, and seniors all play these brain games?',
    a: 'Yes. Nearly every title includes selectable difficulty tiers or adaptive scaling, allowing younger learners, working professionals, and older adults to challenge themselves at a comfortable pace.',
  },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Gamerkie Present — Brain & Logic Arena',
        description:
          'Play 23 free, original HTML5 brain games covering logic, memory, mental math, vocabulary, and visual reflexes.',
      },
      {
        '@type': 'FAQPage',
        mainEntity: HOME_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePortal />

      <div className="container">
        <article className="seo-article home-guide">
          <section>
            <h2>Welcome to Gamerkie Present — The Complete Browser Brain Arena</h2>
            <p>
              Gamerkie Present Brain &amp; Logic Arena brings together 23 handcrafted cognitive
              games designed to sharpen analytical deduction, working memory, numerical agility,
              verbal fluency, and visual reflexes. Unlike bloated gaming portals that rely on heavy
              external embeds or repetitive clones, every single puzzle in this collection runs
              natively inside your browser with crisp touch controls, instant keyboard support, and
              adaptive difficulty levels.
            </p>
            <p>
              Whether you have two minutes during a commute for a fast mental math sprint or twenty
              minutes at night to unravel a complex bridge network or laser prism grid, the arena
              gives you structured progression. Every completed round awards Brain XP, updates your
              personal best per title, and extends your daily consistency streak.
            </p>
          </section>

          <section>
            <h2>Complete Guide to All Four Cognitive Game Categories</h2>

            <h3>1. Logic &amp; Strategy Puzzles (8 Games)</h3>
            <p>
              Deductive reasoning puzzles train your brain to eliminate impossibilities and plan
              several moves ahead. <strong>Mine Grid Logic</strong> challenges you to clear safe
              sectors using numerical neighbor clues and careful flag placement.{' '}
              <strong>Pixel Pic Grid</strong> blends arithmetic clues with visual art as you decode
              row and column sequences to reveal crisp pixel patterns.{' '}
              <strong>Single Stroke Path</strong> tests graph-theory intuition by asking you to
              connect every vertex in one unbroken line, while <strong>Neon Lights Toggle</strong>{' '}
              turns every tap into a chain reaction across adjacent cells.
            </p>
            <p>
              For deeper spatial engineering, <strong>Laser Prism Optics</strong> lets you rotate
              angled mirrors so a continuous beam illuminates every receiver crystal.{' '}
              <strong>Cipher Code Breaker</strong> sharpens hypothesis testing as you crack hidden
              color combinations from structured feedback pegs. <strong>Island Bridge Link</strong>{' '}
              asks you to connect numbered nodes into a single unified network with non-crossing
              single or double bridges, and <strong>Cyber Disk Tower</strong> builds recursive
              move-optimization habits across three vertical pillars.
            </p>

            <h3>2. Memory &amp; Focus Trainers (5 Games)</h3>
            <p>
              Short-term recall and sustained concentration respond rapidly to regular practice.{' '}
              <strong>Quantum Card Match</strong> refines spatial mapping as you pair geometric
              symbols in the fewest possible flips. <strong>Pulse Sequence Echo</strong> combines
              glowing quadrants with synthesized Web Audio tones to stretch auditory-visual
              sequencing. <strong>Flash Number Recall</strong> pushes rapid snapshot encoding by
              hiding scattered digits the moment you tap the first tile.{' '}
              <strong>Matrix Tile Flash</strong> trains visual chunking across expanding grids, and{' '}
              <strong>Dual Echo Memory</strong> delivers a true dual N-back workout where you track
              both spatial grid locations and letter cues several turns in the past.
            </p>

            <h3>3. Math &amp; IQ Challenges (5 Games)</h3>
            <p>
              Strong numerical intuition reduces mental friction in daily calculations and analytical
              exams. <strong>Cage Math Grid</strong> combines Latin-square uniqueness with enclosed
              arithmetic cages, while <strong>Cross Sum Matrix</strong> blends crossword geometry
              with non-repeating digit sums. <strong>Target 24 Solver</strong> encourages creative
              operator combinations to reach an exact numeric goal using four cards.{' '}
              <strong>Rapid Math Sprint</strong> tests calculation accuracy under a ticking clock,
              and <strong>Logic Series IQ</strong> develops abstract pattern recognition across
              arithmetic, geometric, alternating, and prime-shifted sequences.
            </p>

            <h3>4. Word, Visual &amp; Reflex Games (5 Games)</h3>
            <p>
              Speed of perception and vocabulary retrieval keep your mind nimble.{' '}
              <strong>Hidden Word Hunter</strong> rewards systematic grid scanning across horizontal,
              vertical, and diagonal directions, while <strong>Anagram Word Twist</strong> challenges
              you to rearrange scrambled letters under time pressure.{' '}
              <strong>Color Clash Reflex</strong> tests executive inhibitory control by asking you
              to match ink color rather than printed text. <strong>Chroma Odd Spotter</strong> hones
              subtle shade sensitivity as grids grow denser, and{' '}
              <strong>Torch Labyrinth Escape</strong> turns procedural mazes into atmospheric spatial
              mapping challenges inside a narrow cone of light.
            </p>
          </section>

          <section>
            <h2>How to Get the Best Results from Daily Brain Training</h2>
            <ol className="guide-list">
              <li>
                <strong>Start with the Daily 3-Game Workout:</strong> Rather than repeating a single
                familiar puzzle, complete the three rotating games featured at the top of the home
                page to stimulate multiple mental pathways in under ten minutes.
              </li>
              <li>
                <strong>Prioritize accuracy before raw speed:</strong> On logic and math grids,
                building clean deductive habits prevents guessing errors. Once your solve rate stays
                high, step up to larger grids or faster timers.
              </li>
              <li>
                <strong>Use Fullscreen Mode on Mobile:</strong> Every game includes a one-tap
                Fullscreen button and clean sound toggle so you can focus without visual clutter.
              </li>
              <li>
                <strong>Track Personal Bests:</strong> Watch your best score cards climb across each
                category and aim to keep your daily streak active with at least one completed puzzle
                per day.
              </li>
            </ol>
          </section>

          <section>
            <h2>Engineered for Speed, Privacy, and Smooth Gameplay</h2>
            <p>
              Every game page is statically pre-rendered for fast search discovery and immediate
              first paint, while each interactive game module loads lazily only when opened. Sound
              effects are synthesized in real time through your browser&apos;s Web Audio API,
              eliminating bulky media downloads and third-party copyright dependencies. All gameplay
              runs locally on your device, keeping latency near zero even on modest mobile
              connections.
            </p>
          </section>

          <section>
            <h2>Frequently Asked Questions</h2>
            <div className="faq-list">
              {HOME_FAQS.map((item, idx) => (
                <details key={idx} className="faq-item" open={idx === 0}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </article>
      </div>
    </>
  );
}
