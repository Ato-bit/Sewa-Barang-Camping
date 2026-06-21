'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'

interface Barang {
  id: number
  nama: string
  harga: number
  stok: number
  deskripsi?: string
  kategori?: string
  gambar?: string
}

interface CartItem extends Barang {
  quantity: number
}

export default function DashboardHome() {
  const supabase = createClient()
  const [barang, setBarang] = useState<Barang[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  const loadBarang = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('barang').select('*')
      if (error) throw error
      setBarang(data || [])
    } catch (err) {
      console.error('Error loading barang:', err)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    async function init() {
      await loadBarang()
    }
    init()
  }, [loadBarang])

  const filteredBarang = barang.filter(item =>
    item.nama.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getImageSrc = (item: Barang) => {
    if (item.gambar) return item.gambar
    const name = item.nama.toLowerCase()
    if (name.includes('tenda')) return '/Tenda.jpg'
    if (name.includes('kompor')) return '/kompor portable.jpeg'
    if (name.includes('sleeping') || name.includes('bag') || name.includes('selimut')) return '/sleeping-bag.webp'
    return '/logo-campora.png'
  }

  const handleAddToCart = (item: Barang) => {
    const cart = JSON.parse(localStorage.getItem('rental_cart') || '[]')
    const existingItem = cart.find((c: CartItem) => c.id === item.id)

    if (existingItem) {
      existingItem.quantity += 1
    } else {
      cart.push({ ...item, quantity: 1 })
    }

    localStorage.setItem('rental_cart', JSON.stringify(cart))
    alert(`${item.nama} ditambahkan ke keranjang sewa`)
  }

  return (
    <div>
      {/* Search */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Cari perlengkapan camping..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-4 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#264236]"
        />
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center text-[#264236]">Memuat barang...</div>
      ) : filteredBarang.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          Tidak ada barang yang ditemukan
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBarang.map(item => (
            <div key={item.id} className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="relative w-full h-52 bg-gray-200">
                <Image
                  src={getImageSrc(item)}
                  alt={item.nama}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>

              <div className="p-5">
                <h3 className="text-2xl font-bold text-[#264236]">{item.nama}</h3>
                <p className="text-gray-600 mt-2">
                  {item.deskripsi || 'Perlengkapan camping berkualitas tinggi'}
                </p>

                <div className="flex justify-between items-center mt-5">
                  <span className="text-xl font-bold text-[#264236]">
                    Rp {item.harga.toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleAddToCart(item)}
                    disabled={item.stok === 0}
                    className={`px-4 py-2 rounded-xl transition font-semibold ${
                      item.stok > 0
                        ? 'bg-[#264236] text-white hover:bg-[#1d3329]'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {item.stok > 0 ? 'Sewa' : 'Habis'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
