import Link from 'next/link'
import { ReactNode } from 'react'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F1E8] flex">
      <aside className="w-64 bg-[#264236] text-white p-6">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-wide">CAMPORA</h1>
          <p className="text-sm text-gray-300 mt-1">Admin Dashboard</p>
        </div>

        <nav className="space-y-4">
          <Link
            href="/admin"
            className="block rounded-xl px-4 py-3 bg-[#355845] hover:bg-[#406b54] transition"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/data-barang"
            className="block rounded-xl px-4 py-3 hover:bg-[#355845] transition"
          >
            Data Barang
          </Link>
          <Link
            href="/admin/penyewaan"
            className="block rounded-xl px-4 py-3 hover:bg-[#355845] transition"
          >
            Penyewaan
          </Link>
          <Link
            href="/admin/laporan"
            className="block rounded-xl px-4 py-3 hover:bg-[#355845] transition"
          >
            Laporan
          </Link>
        </nav>
      </aside>

      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-[#264236]">Admin Panel</h2>
            <p className="text-gray-600 mt-1">Kelola barang, penyewaan, dan laporan sewa.</p>
          </div>
          <Link
            href="/"
            className="bg-[#264236] text-white px-5 py-3 rounded-xl hover:bg-[#1d3329] transition"
          >
            Kembali ke Home
          </Link>
        </div>

        {children}
      </main>
    </div>
  )
}
