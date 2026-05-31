import type { Metadata } from 'next'
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
import './globals.css'
import { ClientProviders } from './_components/client-providers'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: '400',
})

export const metadata: Metadata = {
  title: 'Coffee Tracker',
  description: 'Track your espresso shots, coffee bags, and café spending',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <body>
        <div className="min-h-screen w-full grid place-items-center bg-[#1c130d] p-0 md:p-8">
          <div className="relative bg-parch text-ink w-full md:w-105 h-dvh md:h-220 md:rounded-[44px] overflow-hidden md:shadow-bezel md:border md:border-black/10">
            <ClientProviders>
              {children}
            </ClientProviders>
          </div>
        </div>
      </body>
    </html>
  )
}
