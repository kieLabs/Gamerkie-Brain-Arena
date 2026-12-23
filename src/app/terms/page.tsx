import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use | Gamerkie Present Brain Arena',
  description: 'Terms and conditions for playing games and accessing guides on Gamerkie Present Brain Arena.',
};

export default function TermsPage() {
  return (
    <div className="container legal-page">
      <h1>Terms of Use</h1>
      <p>
        By accessing and playing games on Gamerkie Present Brain Arena, you agree to use this
        website for lawful, personal, and non-commercial entertainment and educational purposes.
      </p>
      <h2>Intellectual Property</h2>
      <p>
        All game implementations, interface designs, SVG artwork, and written guides published on
        this portal are original works of Gamerkie Present. Unauthorized mass scraping, redistribution,
        or misrepresentation is prohibited.
      </p>
      <h2>Service Availability</h2>
      <p>
        All games are provided &ldquo;as is&rdquo; for entertainment and cognitive exercise. While we
        test every level generator thoroughly, we do not make medical or clinical claims regarding
        cognitive outcomes.
      </p>
    </div>
  );
}
