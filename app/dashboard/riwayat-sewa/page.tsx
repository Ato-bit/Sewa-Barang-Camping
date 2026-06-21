'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Penyewaan {
  id: number
  nama_user: string
  nama_barang: string
  hari: number
  total_harga: number
  status: string
  created_at: string
}

export default function RiwayatSewa() {
  const supabase = createClient()
  const [rentals, setRentals] = useState<Penyewaan[]>([])
  const [loading, setLoading] = useState(true)
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    async function init() {
      const { data: userData } = await supabase.auth.getUser()
      if (userData.user?.email) {
        setUserEmail(userData.user.email)

        const { data, error } = await supabase
          .from('penyewaan')
          .select('*')
          .eq('nama_user', userData.user.email)
          .order('created_at', { ascending: false })

        if (!error && data) {
          setRentals(data)
        }
      }
      setLoading(false)
    }
    init()
  }, [supabase])

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  const activeRentals = rentals.filter(r => r.status === 'active')
  const completedRentals = rentals.filter(r => r.status === 'selesai')

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#264236] mb-8">Riwayat Sewa Barang</h2>

      {/* Active Rentals */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-[#264236] mb-6">Sewa Aktif</h3>
        {activeRentals.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-gray-600 text-center shadow-md">
            Tidak ada sewa aktif
          </div>
        ) : (
          <div className="grid gap-6">
            {activeRentals.map(rental => (
              <div key={rental.id} className="bg-white rounded-2xl shadow-md p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div>
                    <p className="text-gray-600 text-sm">Barang</p>
                    <p className="text-xl font-bold text-[#264236] mt-2">{rental.nama_barang}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Durasi</p>
                    <p className="text-xl font-bold text-[#264236] mt-2">{rental.hari} hari</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Total Harga</p>
                    <p className="text-xl font-bold text-[#264236] mt-2">
                      Rp {rental.total_harga.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Status</p>
                    <p className="text-xl font-bold text-green-600 mt-2">Aktif</p>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <p className="text-gray-600 text-sm mb-2">Alamat Pengambilan</p>
                  <p className="font-bold text-[#264236] text-lg">Jalan Belok-Sidan, Petang</p>
                </div>

                <div className="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                  <p className="text-sm text-blue-800">
                    <strong>Catatan:</strong> Pembayaran dilakukan saat pengambilan barang
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Rentals */}
      <div>
        <h3 className="text-2xl font-bold text-[#264236] mb-6">Riwayat Selesai</h3>
        {completedRentals.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-gray-600 text-center shadow-md">
            Belum ada sewa yang selesai
          </div>
        ) : (
          <div className="grid gap-6">
            {completedRentals.map(rental => (
              <div key={rental.id} className="bg-white rounded-2xl shadow-md p-6 opacity-75">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div>
                    <p className="text-gray-600 text-sm">Barang</p>
                    <p className="text-xl font-bold text-[#264236] mt-2">{rental.nama_barang}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Durasi</p>
                    <p className="text-xl font-bold text-[#264236] mt-2">{rental.hari} hari</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Total Harga</p>
                    <p className="text-xl font-bold text-[#264236] mt-2">
                      Rp {rental.total_harga.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Status</p>
                    <p className="text-xl font-bold text-gray-600 mt-2">Selesai</p>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <p className="text-gray-600 text-sm mb-2">Alamat Pengambilan</p>
                  <p className="font-bold text-[#264236] text-lg">Jalan Belok-Sidan, Petang</p>
                </div>

                <div className="mt-6 bg-gray-50 border-l-4 border-gray-400 p-4 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>Tanggal:</strong> {new Date(rental.created_at).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
