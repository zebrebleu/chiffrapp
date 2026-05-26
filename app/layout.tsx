import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Chiffrapp — Estimez le coût de vos travaux',
  description:
    "Obtenez une estimation rapide du coût de vos travaux de rénovation en France, avec prise en compte de votre région et de l'inflation.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} font-sans bg-brand-bg text-navy antialiased`}>
        {children}
      </body>
    </html>
  )
}
