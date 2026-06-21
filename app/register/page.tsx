'use client'

import Image from 'next/image'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
    } else {
      alert('Cek email kamu untuk verifikasi!')
      router.push('/login')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#264236] via-[#355845] to-[#4E7A61] flex items-center justify-center px-4">

      {/* Card */}
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl rounded-3xl p-8">

        {/* Logo */}
        <div className="flex flex-col items-center">
          <Image
          src="/logo-campora.png"
          alt="Campora Logo"
          width={180}
          height={180}
          className="mx-auto w-80 " />
        </div>

        {/* Form */}
        <form onSubmit={handleRegister}>

          {/* Email */}
          <div className="mb-4">

            <label className="block text-white mb-2 text-sm">
              Email
            </label>

            <input
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/20 text-white placeholder-gray-200 outline-none focus:ring-2 focus:ring-green-300"
            />

          </div>

          {/* Password */}
          <div className="mb-5">

            <label className="block text-white mb-2 text-sm">
              Password
            </label>

            <input
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 border border-white/20 text-white placeholder-gray-200 outline-none focus:ring-2 focus:ring-green-300"
            />

          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/20 border border-red-400 text-red-100 text-sm rounded-xl p-3 mb-4">
              {error}
            </div>
          )}

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-[#264236] py-3 rounded-xl font-bold hover:bg-green-100 transition duration-300"
          >
            {loading ? 'Mendaftar...' : 'Daftar'}
          </button>

          {/* Login Link */}
          <p className="text-center text-sm text-green-100 mt-6">
            Sudah punya akun?{' '}
            <a
              href="/login"
              className="font-semibold text-white hover:underline"
            >
              Login sekarang
            </a>
          </p>

        </form>

      </div>
    </div>
  )
}