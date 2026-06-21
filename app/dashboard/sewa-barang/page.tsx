'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface CartItem {
  id: number
  nama: string
  harga: number
  stok: number
  deskripsi: string
  quantity: number
}

export default function SewaBarang() {
  const supabase = createClient()
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [hari, setHari] = useState(1)
  const [userEmail, setUserEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function init() {
      // Get user
      const { data } = await supabase.auth.getUser()
      if (data.user?.email) {
        setUserEmail(data.user.email)
      }

      // Load cart from localStorage
      const savedCart = JSON.parse(localStorage.getItem('rental_cart') || '[]')
      setCart(savedCart)
      setLoading(false)
    }
    init()
  }, [supabase])

  const totalPrice = cart.reduce((sum, item) => sum + item.harga * item.quantity * hari, 0)
  const isSuccessMessage = (text: string) => text.includes('berhasil')

  const handleQuantityChange = (id: number, newQty: number) => {
    const updated = cart.map(item =>
      item.id === id ? { ...item, quantity: Math.max(1, newQty) } : item
    )
    setCart(updated)
    localStorage.setItem('rental_cart', JSON.stringify(updated))
  }

  const handleRemoveItem = (id: number) => {
    const updated = cart.filter(item => item.id !== id)
    setCart(updated)
    localStorage.setItem('rental_cart', JSON.stringify(updated))
  }

  const handleConfirmRental = async () => {
    if (!userEmail) {
      setMessage('Silakan login terlebih dahulu')
      return
    }

    if (cart.length === 0) {
      setMessage('Keranjang masih kosong')
      return
    }

    try {
      setMessage('Memproses sewa...')

      // Create rental records
      for (const item of cart) {
        const { error: insertError } = await supabase.from('penyewaan').insert([
          {
            nama_user: userEmail,
            nama_barang: item.nama,
            hari,
            total_harga: item.harga * item.quantity * hari,
            quantity: item.quantity,
            status: 'active',
          },
        ])

        if (insertError) {
          setMessage(`Gagal menyewa ${item.nama}: ${insertError.message}`)
          return
        }

        // Update stock
        const { error: updateError } = await supabase
          .from('barang')
          .update({ stok: item.stok - item.quantity })
          .eq('id', item.id)

        if (updateError) {
          setMessage(`Gagal update stok ${item.nama}: ${updateError.message}`)
          return
        }
      }

      setMessage('Sewa berhasil! Silakan lanjut ke riwayat sewa')
      localStorage.removeItem('rental_cart')
      setCart([])
      setTimeout(() => router.push('/dashboard/riwayat-sewa'), 2000)
    } catch (err) {
      setMessage(`Error: ${err}`)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#264236] mb-8">Keranjang Sewa Barang</h2>

      {message && (
        <div className={`mb-6 rounded-2xl p-4 ${isSuccessMessage(message) ? 'bg-green-100 border border-green-300 text-green-900' : 'bg-red-100 border border-red-300 text-red-900'}`}>
          {message}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-md">
          <p className="text-gray-600 mb-4">Keranjang sewa Anda kosong</p>
          <a href="/dashboard" className="text-[#264236] font-semibold hover:underline">
            Kembali ke katalog
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div key={item.id} className="bg-white rounded-2xl shadow-md p-5">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-[#264236]">{item.nama}</h3>
                    <p className="text-gray-600 mt-1">Stok tersedia: {item.stok}</p>
                    <p className="text-xl font-bold text-[#264236] mt-3">
                      Rp {item.harga.toLocaleString()} per hari
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-3 ml-4">
                    <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-2">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="px-3 py-1 text-lg font-bold text-[#264236] hover:bg-gray-200 rounded"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-bold text-[#264236]">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="px-3 py-1 text-lg font-bold text-[#264236] hover:bg-gray-200 rounded"
                        disabled={item.quantity >= item.stok}
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-600 hover:text-red-800 font-semibold text-sm"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-white rounded-2xl shadow-md p-6 h-fit">
            <h3 className="text-2xl font-bold text-[#264236] mb-6">Ringkasan Sewa</h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-3">Durasi Sewa (hari)</label>
                <input
                  type="number"
                  min="1"
                  value={hari}
                  onChange={(e) => setHari(Math.max(1, Number(e.target.value)))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#264236]"
                />
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between text-gray-700">
                  <span>Jumlah Barang:</span>
                  <span className="font-bold text-[#264236]">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Durasi:</span>
                  <span className="font-bold text-[#264236]">{hari} hari</span>
                </div>
                <div className="flex justify-between text-2xl font-bold text-[#264236] border-t pt-3">
                  <span>Total Harga:</span>
                  <span>Rp {totalPrice.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleConfirmRental}
              className="w-full bg-[#264236] text-white py-3 rounded-xl font-semibold hover:bg-[#1d3329] transition"
            >
              Konfirmasi Sewa
            </button>

            <a
              href="/dashboard"
              className="block w-full mt-4 text-center text-[#264236] font-semibold hover:underline"
            >
              Lanjut Belanja
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
