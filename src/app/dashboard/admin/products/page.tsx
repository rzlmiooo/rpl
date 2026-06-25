'use client';

import { useState, useEffect } from 'react';

interface Product {
  id: number;
  sku: string | null;
  name: string;
  price: string;
  stock: number;
  createdAt: string;
}

interface ProductForm {
  sku: string;
  name: string;
  price: string;
  stock: string;
}

const emptyForm: ProductForm = { sku: '', name: '', price: '', stock: '' };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    if (data.success) setProducts(data.data);
  };

  const formatCurrency = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
    }).format(num);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      sku: form.sku || undefined,
      name: form.name,
      price: parseFloat(form.price),
      stock: parseInt(form.stock),
    };

    try {
      const url = editId ? `/api/products/${editId}` : '/api/products';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        setError(data.error);
        setLoading(false);
        return;
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);
      fetchProducts();
    } catch {
      setError('Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditId(product.id);
    setForm({
      sku: product.sku || '',
      name: product.name,
      price: product.price,
      stock: product.stock.toString(),
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;

    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    fetchProducts();
  };

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="animate-slideUp">
      <div className="page-header">
        <div>
          <h2>📦 Data Barang</h2>
          <p>Kelola data produk dan stok barang</p>
        </div>
        <button id="add-product-button" className="btn btn-primary" onClick={openCreate}>
          ＋ Tambah Barang
        </button>
      </div>

      <div className="card mb-6">
        <input
          id="product-search-admin"
          className="input w-full"
          type="text"
          placeholder="🔍 Cari barang berdasarkan nama atau SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Nama Produk</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                  Tidak ada data produk
                </td>
              </tr>
            ) : (
              filteredProducts.map(product => (
                <tr key={product.id}>
                  <td>
                    <span className="badge badge-info">{product.sku || '-'}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{product.name}</td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    {product.stock <= 0 ? (
                      <span className="badge badge-danger">Habis</span>
                    ) : product.stock <= 10 ? (
                      <span className="badge badge-warning">Menipis</span>
                    ) : (
                      <span className="badge badge-success">Tersedia</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(product)}>
                        ✏️ Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Barang' : 'Tambah Barang Baru'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="login-error">{error}</div>}

                <div className="input-group">
                  <label htmlFor="product-sku">SKU (Opsional)</label>
                  <input
                    id="product-sku"
                    className="input"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="Contoh: PRD-001"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="product-name">Nama Barang</label>
                  <input
                    id="product-name"
                    className="input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Nama barang"
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="product-price">Harga (Rp)</label>
                  <input
                    id="product-price"
                    className="input"
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0"
                    required
                    min="0"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="product-stock">Stok</label>
                  <input
                    id="product-stock"
                    className="input"
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    placeholder="0"
                    required
                    min="0"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : (editId ? 'Simpan Perubahan' : 'Tambah Barang')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
