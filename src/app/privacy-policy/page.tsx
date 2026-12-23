import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Gamerkie Present Brain Arena',
  description: 'Privacy Policy detailing local storage usage, cookies, and Google AdSense advertising practices.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container legal-page">
      <h1>Privacy Policy</h1>
      <p>Last Updated: December 2026</p>
      <p>
        Gamerkie Present Brain Arena respects visitor privacy. This policy explains what information
        is handled when you play games on our website.
      </p>
      <h2>1. Local Browser Storage</h2>
      <p>
        We do not require user registration or collect personal names, phone numbers, or passwords.
        Game settings (audio mute preference), high scores, Brain XP, and daily workout streaks are
        saved solely on your device using browser <code>localStorage</code>.
      </p>
      <h2>2. Advertising and Cookies (Google AdSense)</h2>
      <p>
        We may display third-party advertisements through Google AdSense to keep all games free.
        Google and its partners may use cookies to serve ads based on your prior visits to this site
        or other websites. Users can manage or opt out of personalized advertising through Google Ads
        Settings.
      </p>
      <h2>3. Third-Party Links and Security</h2>
      <p>
        We strive to maintain clean, secure code free of intrusive scripts. If you have privacy
        questions, please reach out via our Contact page.
      </p>
    </div>
  );
}
