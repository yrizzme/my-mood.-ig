'use client';

import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm text-[var(--color-text-secondary)]">
            <Link href="/about" className="hover:text-lavender transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-lavender transition-colors">
              Contact
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-lavender transition-colors"
            >
              GitHub
            </a>
            <Link href="/privacy" className="hover:text-lavender transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-[var(--color-text-secondary)] opacity-70">
          <p>mood<span className="text-lavender">.</span> · 2025-2026</p>
        </div>

        <div className="mt-2 text-center text-xs text-[var(--color-text-secondary)] opacity-50">
          <p>📍 made with lavender + cream</p>
        </div>
      </div>
    </footer>
  );
}
