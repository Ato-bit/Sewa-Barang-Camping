'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const isActive = (path: string) => pathname === path

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#264236] text-white p-6">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-wide">CAMPORA</h1>
          <p className="text-sm text-gray-300 mt-1">User Dashboard</p>
        </div>

        <nav className="space-y-4">
          <Link
            href="/dashboard"
            className={`w-full text-left px-4 py-3 rounded-xl transition block ${
              isActive('/dashboard')
                ? 'bg-[#355845] hover:bg-[#406b54]'
                : 'hover:bg-[#355845]'
            }`}
          >
            Home
          </Link>
          <Link
            href="/dashboard/sewa-barang"
            className={`w-full text-left px-4 py-3 rounded-xl transition block ${
              isActive('/dashboard/sewa-barang')
                ? 'bg-[#355845] hover:bg-[#406b54]'
                : 'hover:bg-[#355845]'
            }`}
          >
            Sewa Barang
          </Link>
          <Link
            href="/dashboard/riwayat-sewa"
            className={`w-full text-left px-4 py-3 rounded-xl transition block ${
              isActive('/dashboard/riwayat-sewa')
                ? 'bg-[#355845] hover:bg-[#406b54]'
                : 'hover:bg-[#355845]'
            }`}
          >
            Riwayat Sewa
          </Link>
          <Link
            href="/dashboard/profile"
            className={`w-full text-left px-4 py-3 rounded-xl transition block ${
              isActive('/dashboard/profile')
                ? 'bg-[#355845] hover:bg-[#406b54]'
                : 'hover:bg-[#355845]'
            }`}
          >
            Profile
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-[#264236]">Dashboard Pengguna</h2>
            <p className="text-gray-600 mt-1">Temukan perlengkapan camping terbaik untuk petualanganmu</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-[#264236] text-white px-5 py-3 rounded-xl hover:bg-[#1d3329] transition"
          >
            Logout
          </button>
        </div>

        {children}
      </main>
    </div>
  )
}
