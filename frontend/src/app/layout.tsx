import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import AppWrapper from '@/components/layout/AppWrapper';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Second Brain — Personal Knowledge Workspace',
  description: 'A premium personal knowledge management and RAG assistant.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body 
        className="min-h-full bg-warm-bg text-near-black flex flex-col md:flex-row"
        suppressHydrationWarning
      >
        <AppWrapper>
          {children}
        </AppWrapper>
      </body>
    </html>
  );
}
