import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default async function DashboardLayout({ children }) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar user={session.user} />

      {/* Main content — offset by sidebar width */}
      <main className="ml-[240px] min-h-screen">
        {children}
      </main>
    </div>
  )
}