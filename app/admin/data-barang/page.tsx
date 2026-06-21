'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { createClient } from '@/lib/supabase/client'

type Barang = {
  id: string
  nama: string
  kategori: string
  stok: number
  harga: number
}

export default function DataBarangPage() {
  const supabase = createClient()
  const [items, setItems] = useState<Barang[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newItem, setNewItem] = useState({ nama: '', kategori: 'Tenda', stok: 1, harga: 0 })
  const [editValues, setEditValues] = useState({ nama: '', kategori: '', stok: 0, harga: 0 })

  const loadItems = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('barang')
      .select('id,nama,kategori,stok,harga')
      .order('created_at', { ascending: false })

    if (error) {
      setError('Gagal memuat data barang.')
      setItems([])
    } else {
      setItems(data as Barang[])
      setError(null)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    async function init() {
      await loadItems()
    }
    init()
  }, [loadItems])

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!newItem.nama || newItem.stok < 0 || newItem.harga < 0) {
      setError('Lengkapi data barang dengan benar.')
      return
    }

    const { error } = await supabase.from('barang').insert([newItem])

    if (error) {
      setError('Gagal menambahkan barang.')
      return
    }

    setNewItem({ nama: '', kategori: 'Tenda', stok: 1, harga: 0 })
    loadItems()
  }

  function startEdit(item: Barang) {
    setEditingId(item.id)
    setEditValues({ nama: item.nama, kategori: item.kategori, stok: item.stok, harga: item.harga })
  }

  async function handleSave(id: string) {
    setError(null)

    if (!editValues.nama || editValues.stok < 0 || editValues.harga < 0) {
      setError('Data edit tidak valid.')
      return
    }

    const { error } = await supabase
      .from('barang')
      .update({
        nama: editValues.nama,
        kategori: editValues.kategori,
        stok: editValues.stok,
        harga: editValues.harga,
      })
      .eq('id', id)

    if (error) {
      setError('Gagal memperbarui barang.')
      return
    }

    setEditingId(null)
    loadItems()
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm('Hapus barang ini?')
    if (!confirmed) return

    const { error } = await supabase.from('barang').delete().eq('id', id)
    if (error) {
      setError('Gagal menghapus barang.')
      return
    }

    loadItems()
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-3xl shadow-md">
        <h2 className="text-2xl font-bold text-[#264236] mb-4">Data Barang</h2>
        <form onSubmit={handleAdd} className="grid gap-4 md:grid-cols-4">
          <input
            type="text"
            placeholder="Nama barang"
            value={newItem.nama}
            onChange={(e) => setNewItem({ ...newItem, nama: e.target.value })}
            className="rounded-2xl border border-gray-300 px-4 py-3"
          />
          <select
            value={newItem.kategori}
            onChange={(e) => setNewItem({ ...newItem, kategori: e.target.value })}
            className="rounded-2xl border border-gray-300 px-4 py-3"
          >
            <option value="Tenda">Tenda</option>
            <option value="Sleeping Bag">Sleeping Bag</option>
            <option value="Kompor">Kompor</option>
            <option value="Aksesoris">Aksesoris</option>
          </select>
          <input
            type="number"
            min={0}
            value={newItem.stok}
            onChange={(e) => setNewItem({ ...newItem, stok: Number(e.target.value) })}
            className="rounded-2xl border border-gray-300 px-4 py-3"
            placeholder="Stok"
          />
          <div className="flex gap-3">
            <input
              type="number"
              min={0}
              value={newItem.harga}
              onChange={(e) => setNewItem({ ...newItem, harga: Number(e.target.value) })}
              className="w-full rounded-2xl border border-gray-300 px-4 py-3"
              placeholder="Harga"
            />
            <button type="submit" className="rounded-2xl bg-[#264236] px-6 py-3 text-white hover:bg-[#1d3329] transition">
              Tambah
            </button>
          </div>
        </form>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-md overflow-x-auto">
        <h3 className="text-2xl font-bold text-[#264236] mb-6">Daftar Barang</h3>
        {loading ? (
          <div className="text-[#264236]">Memuat data barang...</div>
        ) : (
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 text-gray-600">
                <th className="py-3">Nama Barang</th>
                <th className="py-3">Kategori</th>
                <th className="py-3">Stok</th>
                <th className="py-3">Harga</th>
                <th className="py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-gray-500">
                    Tidak ada barang.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100">
                    <td className="py-4">
                      {editingId === item.id ? (
                        <input
                          type="text"
                          value={editValues.nama}
                          onChange={(e) => setEditValues({ ...editValues, nama: e.target.value })}
                          className="w-full rounded-2xl border border-gray-300 px-3 py-2"
                        />
                      ) : (
                        item.nama
                      )}
                    </td>
                    <td className="py-4">
                      {editingId === item.id ? (
                        <input
                          type="text"
                          value={editValues.kategori}
                          onChange={(e) => setEditValues({ ...editValues, kategori: e.target.value })}
                          className="w-full rounded-2xl border border-gray-300 px-3 py-2"
                        />
                      ) : (
                        item.kategori
                      )}
                    </td>
                    <td className="py-4">
                      {editingId === item.id ? (
                        <input
                          type="number"
                          min={0}
                          value={editValues.stok}
                          onChange={(e) => setEditValues({ ...editValues, stok: Number(e.target.value) })}
                          className="w-24 rounded-2xl border border-gray-300 px-3 py-2"
                        />
                      ) : (
                        item.stok
                      )}
                    </td>
                    <td className="py-4">
                      {editingId === item.id ? (
                        <input
                          type="number"
                          min={0}
                          value={editValues.harga}
                          onChange={(e) => setEditValues({ ...editValues, harga: Number(e.target.value) })}
                          className="w-32 rounded-2xl border border-gray-300 px-3 py-2"
                        />
                      ) : (
                        `Rp ${item.harga.toLocaleString()}`
                      )}
                    </td>
                    <td className="py-4 space-x-2">
                      {editingId === item.id ? (
                        <>
                          <button
                            onClick={() => handleSave(item.id)}
                            className="rounded-2xl bg-yellow-400 px-4 py-2 text-white hover:bg-yellow-500 transition"
                          >
                            Simpan
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-2xl bg-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-400 transition"
                          >
                            Batal
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(item)}
                            className="rounded-2xl bg-yellow-400 px-4 py-2 text-white hover:bg-yellow-500 transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="rounded-2xl bg-red-500 px-4 py-2 text-white hover:bg-red-600 transition"
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
