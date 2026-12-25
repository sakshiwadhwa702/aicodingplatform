import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Saturn.ai — AI Engineering Career Hub & Studio',
  description: 'AI-driven engineering career hub, intelligent coding practice, and executive career intelligence.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased bg-[#FAF8F5] text-[#1E1A17] font-sans selection:bg-[#EFE7DC] selection:text-[#6F52E6]">
        {children}
      </body>
    </html>
  );
}
