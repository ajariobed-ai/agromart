import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Argomart — Know what’s in stock before you travel',
  description:
    'Argomart is an agricultural marketplace for Nigeria. Check store stock, reserve items for pickup and discover produce listed by farmers.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-NG">
      <body>{children}</body>
    </html>
  )
}
