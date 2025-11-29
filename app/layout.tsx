import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Providers from '@/components/Providers'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'NotSoBad - Faction Paladium',
  description: 'Site officiel de la faction NotSoBad sur Paladium',
  icons: {
    icon: [
      {url: '/favicon.ico' },
      {url: '/icon1.png', type: 'image/png' },
      {url: '/icon0.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'NotSoBad - Faction Paladium',
    description: 'Site officiel de la faction NotSoBad sur Paladium',
    siteName: 'NotSoBad',
    url: '/',
    images: [
      {
        url: '/og-image.svg',
        alt: 'NotSoBad - Paladium',
        type: 'image/svg+xml',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NotSoBad - Faction Paladium',
    description: 'Site officiel de la faction NotSoBad sur Paladium',
    images: ['/og-image.svg'],
  },
  robots: {
    index: true,
    follow: true,
  },
}
 

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <Providers>
          <Navbar />
          {children}
          <Footer />
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: '#2D2D2D',
                color: '#fff',
                border: '1px solid #FF6B35',
              },
            }}
          />
          {/* JSON-LD Organization for Google */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "NotSoBad",
                "url": "/",
                "logo": "/icon1.png",
                "sameAs": [
                  "https://paladium-pvp.fr",
                  "https://discord.gg/YjrWHjtqz2"
                ]
              }),
            }}
          />
        </Providers>
      </body>
    </html>
  )
}

