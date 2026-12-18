import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VARDANTRA | Interactive 3D Spatial Commerce',
  description: 'Multi-tenant Interactive 3D Floor-Plan & Unit Selector SaaS',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#090D16] text-[#F8FAFC] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
