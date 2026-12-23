import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong className="footer-brand">Gamerkie Present — Brain &amp; Logic Arena</strong>
          <p className="footer-desc">
            A fast, browser-native cognitive gaming hub featuring 23 original logic, memory, math,
            word, and reflex puzzles engineered for instant play across mobile and desktop devices.
          </p>
        </div>

        <nav className="footer-links" aria-label="Legal and Support">
          <Link href="/">Home</Link>
          <Link href="/about">About Us</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Gamerkie Present. All games and guides are original works.</span>
      </div>
    </footer>
  );
}
