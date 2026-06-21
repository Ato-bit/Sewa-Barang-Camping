'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Sewa = {
  id: string
  nama_user: string
  nama_barang: string
  hari: number
  total_harga: number
  quantity?: number
  status: string
}

export default function PenyewaanPage() {
  const supabase = createClient()
  const [rentals, setRentals] = useState<Sewa[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadRentals()
  }, [])

  async function loadRentals() {
    setLoading(true)
    const { data, error } = await supabase
      .from('penyewaan')
      .select('id,nama_user,nama_barang,hari,total_harga,quantity,status')
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (error) {
      setError('Gagal memuat data penyewaan.')
      setRentals([])
    } else {
      setRentals(data as Sewa[])
      setError(null)
    }
    setLoading(false)
  }

  async function markSelesai(id: string) {
    const { data: rentalData, error: rentalError } = await supabase
      .from('penyewaan')
      .select('nama_barang,quantity')
      .eq('id', id)
      .single()

    if (rentalError || !rentalData) {
      setError('Gagal memuat data penyewaan.')
      return
    }

    const quantity = rentalData.quantity ?? 1
    const { data: barangData, error: barangError } = await supabase
      .from('barang')
      .select('id,stok')
      .eq('nama', rentalData.nama_barang)
      .single()

    if (barangError || !barangData) {
      setError('Gagal menemukan barang untuk pengembalian stok.')
      return
    }

    const updatedStock = barangData.stok + quantity
    const { error: updateStockError } = await supabase
      .from('barang')
      .update({ stok: updatedStock })
      .eq('id', barangData.id)

    if (updateStockError) {
      setError('Gagal mengembalikan stok barang.')
      return
    }

    const { error: statusError } = await supabase
      .from('penyewaan')
      .update({ status: 'selesai' })
      .eq('id', id)

    if (statusError) {
      await supabase
        .from('barang')
        .update({ stok: barangData.stok })
        .eq('id', barangData.id)
      setError('Gagal menyelesaikan penyewaan.')
      return
    }

    loadRentals()
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-md">
        <h2 className="text-2xl font-bold text-[#264236] mb-3">Penyewaan Aktif</h2>
        <p className="text-gray-600">Lihat daftar pengguna yang sedang menyewa saat ini.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-md overflow-x-auto">
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        {loading ? (
          <div className="text-[#264236]">Memuat data penyewaan...</div>
        ) : rentals.length === 0 ? (
          <div className="text-gray-500">Tidak ada penyewaan aktif.</div>
        ) : (
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 text-gray-600">
                <th className="py-3">Nama User</th>
                <th className="py-3">Nama Barang</th>
                <th className="py-3">Hari</th>
                <th className="py-3">Total Harga</th>
                <th className="py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((item) => (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="py-4">{item.nama_user}</td>
                  <td className="py-4">{item.nama_barang}</td>
                  <td className="py-4">{item.hari} hari</td>
                  <td className="py-4">Rp {item.total_harga.toLocaleString()}</td>
                  <td className="py-4">
                    <button
                      onClick={() => markSelesai(item.id)}
                      className="rounded-2xl bg-[#264236] px-4 py-2 text-white hover:bg-[#1d3329] transition"
                    >
                      Selesai
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
