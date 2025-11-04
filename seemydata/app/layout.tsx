import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'See My Data - Real-time Metadata Dashboard',
  description: 'See your personal metadata in real-time and discover what it\'s worth to companies',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

