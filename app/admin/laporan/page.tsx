'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Laporan = {
  id: string
  nama_user: string
  nama_barang: string
  hari: number
  total_harga: number
  status: string
}

export default function LaporanPage() {
  const supabase = createClient()
  const [reports, setReports] = useState<Laporan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadReports()
  }, [])

  async function loadReports() {
    setLoading(true)
    const { data, error } = await supabase
      .from('penyewaan')
      .select('id,nama_user,nama_barang,hari,total_harga,status')
      .eq('status', 'selesai')
      .order('created_at', { ascending: false })

    if (error) {
      setError('Gagal memuat laporan.')
      setReports([])
    } else {
      setReports(data as Laporan[])
      setError(null)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-md">
        <h2 className="text-2xl font-bold text-[#264236] mb-3">Laporan Penyewaan</h2>
        <p className="text-gray-600">Semua sewa yang sudah selesai akan tercatat di sini.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-md overflow-x-auto">
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        {loading ? (
          <div className="text-[#264236]">Memuat laporan...</div>
        ) : reports.length === 0 ? (
          <div className="text-gray-500">Belum ada laporan penyewaan selesai.</div>
        ) : (
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 text-gray-600">
                <th className="py-3">Nama User</th>
                <th className="py-3">Nama Barang</th>
                <th className="py-3">Hari</th>
                <th className="py-3">Total Harga</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id} className="border-b border-gray-100">
                  <td className="py-4">{report.nama_user}</td>
                  <td className="py-4">{report.nama_barang}</td>
                  <td className="py-4">{report.hari} hari</td>
                  <td className="py-4">Rp {report.total_harga.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
