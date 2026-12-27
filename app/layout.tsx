import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Saturn.ai — AI Engineering Practice Platform',
  description: 'AI-driven engineering career and coding practice platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
