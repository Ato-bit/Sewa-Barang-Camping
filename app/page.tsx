'use client'

import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  return (
    <main className="min-h-screen bg-[#F5F1E8] flex items-center justify-center">
      <div className="text-center">

        <img src="/logo-campora.png" alt="Campora Logo" className="mx-auto w-250 mb-8"/>

        <div className="mt-8 flex gap-4 justify-center">

          <button
            onClick={() => router.push('/login')}
            className="px-6 py-3 bg-[#264236] text-white rounded-xl hover:bg-[#1c2f27] transition font-semibold text-lg tracking-wide"
          >
            User
          </button>

          <button
            onClick={() => router.push('/admin')}
            className="px-6 py-3 border border-[#264236] text-[#264236] rounded-xl hover:bg-[#264236] hover:text-white transition font-semibold text-lg tracking-wide"
          >
            Admin
          </button>

        </div>

      </div>
    </main>
  )
}