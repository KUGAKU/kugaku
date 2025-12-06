import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '3D Hand Gesture App',
  description: 'Interactive 3D application controlled by hand gestures',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
