import Link from 'next/link'
import { createClient as createServerClient } from '@/lib/supabase/server'

export default async function AdminDashboard() {
  const supabase = await createServerClient()

  // total barang
  const { count: barangCount } = await supabase
    .from('barang')
    .select('*', { head: true, count: 'exact' })

  // sedang disewa (active)
  const { count: aktifCount } = await supabase
    .from('penyewaan')
    .select('*', { head: true, count: 'exact' })
    .eq('status', 'active')

  // total user: try profiles table, fall back to unique nama_user in penyewaan
  let userCount: number | null = null

  const { error: profileError, count: profileCount } = await supabase
    .from('profiles')
    .select('id', { head: true, count: 'exact' })

  if (!profileError && typeof profileCount === 'number') {
    userCount = profileCount
  } else {
    // fallback: count distinct nama_user from penyewaan
    const { data: usersRows } = await supabase.from('penyewaan').select('nama_user')
    userCount = usersRows ? Array.from(new Set(usersRows.map((r: any) => r.nama_user))).length : 0
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-gray-500 text-sm">Total Barang</h3>
          <p className="text-4xl font-bold text-[#264236] mt-2">{barangCount ?? 0}</p>
          <p className="text-gray-500 mt-2">Jumlah item yang tersedia di sistem.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-gray-500 text-sm">Sedang Disewa</h3>
          <p className="text-4xl font-bold text-[#264236] mt-2">{aktifCount ?? 0}</p>
          <p className="text-gray-500 mt-2">Rental yang sedang aktif saat ini.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-gray-500 text-sm">Total User</h3>
          <p className="text-4xl font-bold text-[#264236] mt-2">{userCount ?? 0}</p>
          <p className="text-gray-500 mt-2">Pengguna yang sudah terdaftar.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-2xl font-bold text-[#264236] mb-3">Data Barang</h3>
          <p className="text-gray-600 mb-5">Kelola stok dan harga barang yang disewakan.</p>
          <Link
            href="/admin/data-barang"
            className="inline-block bg-[#264236] text-white px-5 py-3 rounded-xl hover:bg-[#1d3329] transition"
          >
            Buka Data Barang
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-2xl font-bold text-[#264236] mb-3">Penyewaan</h3>
          <p className="text-gray-600 mb-5">Lihat siapa yang sedang menyewa dan detail sewa mereka.</p>
          <Link
            href="/admin/penyewaan"
            className="inline-block bg-[#264236] text-white px-5 py-3 rounded-xl hover:bg-[#1d3329] transition"
          >
            Buka Penyewaan
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-2xl font-bold text-[#264236] mb-3">Laporan</h3>
          <p className="text-gray-600 mb-5">Tampilkan riwayat sewa yang sudah selesai.</p>
          <Link
            href="/admin/laporan"
            className="inline-block bg-[#264236] text-white px-5 py-3 rounded-xl hover:bg-[#1d3329] transition"
          >
            Buka Laporan
          </Link>
        </div>
      </div>
    </div>
  )
}
