import { Toaster } from 'sonner'
import './globals.css'

export const metadata = {
  title: {
    default: 'SQLSense — Query your database in plain English',
    template: '%s | SQLSense',
  },
  description:
    'Ask questions in plain English, get SQL, see results instantly. AI-powered database queries for everyone.',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#fff',
              border: '1px solid #4c1d95',
            },
          }}
        />
      </body>
    </html>
  )
}