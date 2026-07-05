import './globals.css';

export const metadata = {
  title: 'DESIGN.md Extractor — Design Token Scraper',
  description:
    'Extract design tokens (colors, typography, spacing, shadows, motion) from any website and generate DESIGN.md or SKILL.md files for AI coding agents.',
  authors: [{ name: 'Ronak Munjapara', url: 'https://github.com/RonakMunjapara' }],
  creator: 'Ronak Munjapara',
  keywords: [
    'design tokens', 'design system', 'DESIGN.md', 'color palette extractor',
    'typography extractor', 'CSS scraper', 'AI design tools', 'Next.js',
    'design system generator', 'theme extractor', 'SKILL.md',
  ],
  openGraph: {
    title: 'DESIGN.md Extractor',
    description: 'Reverse-engineer design tokens from any live website.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
