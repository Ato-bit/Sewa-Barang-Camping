'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface UserProfile {
  email: string
  name?: string
  createdAt?: string
}

export default function Profile() {
  const supabase = createClient()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProfile() {
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        setProfile({
          email: data.user.email || '',
          name: data.user.user_metadata?.name || 'Pengguna',
          createdAt: data.user.created_at,
        })
      }
      setLoading(false)
    }
    loadProfile()
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Silakan login terlebih dahulu</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#264236] mb-8">Profil Akun</h2>

      {/* Profile Info */}
      <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
        <div className="mb-8 text-center">
          <div className="w-24 h-24 bg-[#264236] rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl text-white">{profile.name?.charAt(0).toUpperCase() || 'P'}</span>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-gray-600 text-sm font-semibold">Nama</label>
            <p className="text-2xl text-[#264236] font-bold mt-2">{profile.name}</p>
          </div>

          <div>
            <label className="text-gray-600 text-sm font-semibold">Email</label>
            <p className="text-2xl text-[#264236] font-bold mt-2">{profile.email}</p>
          </div>

          <div>
            <label className="text-gray-600 text-sm font-semibold">Tanggal Bergabung</label>
            <p className="text-2xl text-[#264236] font-bold mt-2">
              {profile.createdAt
                ? new Date(profile.createdAt).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                : '-'}
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <div className="mt-10 pt-8 border-t">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition text-lg"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-6 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-4">Informasi Akun</h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li>Anda dapat menambahkan barang ke keranjang sewa</li>
          <li>Sewa akan diproses dari Jalan Belok-Sidan, Petang</li>
          <li>Pembayaran dilakukan saat pengambilan barang</li>
          <li>Lihat riwayat sewa di halaman Riwayat</li>
        </ul>
      </div>
    </div>
  )
}
