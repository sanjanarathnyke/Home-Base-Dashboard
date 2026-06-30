import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Bitcount_Single, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ServiceWorkerRegistrar } from '@/components/service-worker-registrar'

const bitcountSingle = Bitcount_Single({ 
  variable: '--font-bitcount-single', 
  subsets: ['latin'],
  adjustFontFallback: false 
})
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Server Monitoring Dashboard',
  description: 'Linux server control panel - Monitor system metrics, manage services, and execute safe server actions',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#1a1f2e' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${bitcountSingle.variable} ${geistMono.variable} dark bg-background`}>
      <body className="font-sans antialiased text-foreground">
        <ServiceWorkerRegistrar />
        <div className="flex h-screen bg-background">
          <div className="flex-1 flex flex-col">
            {children}
          </div>
        </div>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
