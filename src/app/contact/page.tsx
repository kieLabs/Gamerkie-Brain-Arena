import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | Gamerkie Present Brain Arena',
  description: 'Get in touch with the Gamerkie Present team for bug reports, game feedback, or inquiries.',
};

export default function ContactPage() {
  return (
    <div className="container legal-page">
      <h1>Contact Us</h1>
      <p>
        Have feedback on a puzzle, spotted a bug, or want to suggest a new cognitive challenge? We
        welcome constructive feedback from players worldwide.
      </p>
      <div className="contact-box">
        <p><strong>Portal:</strong> Gamerkie Present — Brain &amp; Logic Arena</p>
        <p><strong>Support Email:</strong> contact@gamerkie.com</p>
        <p><strong>Response Time:</strong> Typically within 2–3 business days.</p>
      </div>
    </div>
  );
}
