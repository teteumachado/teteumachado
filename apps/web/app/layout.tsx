import { Geist_Mono, Montserrat, Merriweather } from 'next/font/google'

import '@workspace/ui/globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { QueryProvider } from '@/components/query-provider'
import { Toaster } from '@workspace/ui/components/sonner'
import { cn } from '@workspace/ui/lib/utils'
import type { Metadata } from 'next'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-sans' })

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

const merriweather = Merriweather({
  subsets: ['latin'],
  variable: '--font-merriweather',
  weight: ['400', '700'],
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

const schemaPerson = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Matheus Machado',
  url: 'https://matheusmachado.xyz',
  sameAs: [
    'https://instagram.com/mmatheusmachadoo',
    'https://x.com/teteurocha28',
  ],
}

const schemaWebsite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Matheus Machado',
  url: 'https://matheusmachado.xyz',
}

export const metadata: Metadata = {
  metadataBase: new URL('https://matheusmachado.xyz'),
  other: {
    'script:ld+json': [
      JSON.stringify(schemaPerson).replace(/</g, '\\u003c'),
      JSON.stringify(schemaWebsite).replace(/</g, '\\u003c'),
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt"
      suppressHydrationWarning
      className={cn(
        'antialiased',
        montserrat.variable,
        fontMono.variable,
        merriweather.variable,
        geistMono.variable
      )}
    >
      <body>
        <ThemeProvider>
          <QueryProvider>
            {children}
            <Toaster />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
