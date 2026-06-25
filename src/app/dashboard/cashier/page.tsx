'use client';

import { useState, useEffect, useRef } from 'react';

interface Product {
  id: number;
  sku: string | null;
  name: string;
  price: string;
  stock: number;
}

interface CartItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
  stock: number;
}

interface ReceiptData {
  transactionId: number;
  items: CartItem[];
  totalAmount: number;
  paymentAmount: number;
  change: number;
  date: string;
}

export default function CashierPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [error, setError] = useState('');
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    if (data.success) setProducts(data.data);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      if (product.stock <= 0) return prev;
      return [...prev, {
        productId: product.id,
        name: product.name,
        price: parseFloat(product.price),
        qty: 1,
        stock: product.stock,
      }];
    });
  };

  const updateQty = (productId: number, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.productId !== productId) return item;
          const newQty = item.qty + delta;
          if (newQty <= 0) return { ...item, qty: 0 };
          if (newQty > item.stock) return item;
          return { ...item, qty: newQty };
        })
        .filter(item => item.qty > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
    }).format(val);
  };

  const handleCheckout = async () => {
    const payment = parseInt(paymentAmount);
    if (!payment || payment < totalAmount) {
      setError('Jumlah pembayaran kurang dari total belanja');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.productId,
            qty: item.qty,
            price: item.price,
          })),
          paymentAmount: payment,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error);
        setLoading(false);
        return;
      }

      setReceipt({
        transactionId: data.data.transactionId,
        items: [...cart],
        totalAmount: data.data.totalAmount,
        paymentAmount: payment,
        change: data.data.change,
        date: new Date().toLocaleString('id-ID'),
      });

      setCart([]);
      setPaymentAmount('');
      fetchProducts(); // Refresh stock
    } catch {
      setError('Gagal memproses transaksi');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  // Receipt Modal
  if (receipt) {
    return (
      <div className="animate-fadeIn">
        <div className="page-header">
          <div>
            <h2>✅ Transaksi Berhasil</h2>
            <p>Transaksi #{receipt.transactionId} telah berhasil diproses</p>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={handlePrint}>🖨️ Cetak Struk</button>
            <button className="btn btn-ghost" onClick={() => setReceipt(null)}>Transaksi Baru</button>
          </div>
        </div>

        <div ref={receiptRef} className="receipt" id="receipt-print">
          <div className="receipt-header">
            <h2>LAWU DIGITAL</h2>
            <p>Magetan</p>
            <p style={{ marginTop: '8px' }}>================================</p>
            <p>No: #{receipt.transactionId}</p>
            <p>{receipt.date}</p>
          </div>

          <div className="receipt-items">
            {receipt.items.map((item, idx) => (
              <div key={idx}>
                <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                <div className="receipt-item">
                  <span>{item.qty} x {formatCurrency(item.price)}</span>
                  <span>{formatCurrency(item.price * item.qty)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="receipt-total">
            <span>TOTAL</span>
            <span>{formatCurrency(receipt.totalAmount)}</span>
          </div>
          <div className="receipt-item" style={{ marginTop: '4px' }}>
            <span>Bayar</span>
            <span>{formatCurrency(receipt.paymentAmount)}</span>
          </div>
          <div className="receipt-item">
            <span>Kembali</span>
            <span style={{ fontWeight: 'bold' }}>{formatCurrency(receipt.change)}</span>
          </div>

          <div className="receipt-footer">
            <p>================================</p>
            <p>Terima kasih atas kunjungan Anda!</p>
            <p>Lawu Digital Magetan</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slideUp">
      <div className="page-header">
        <div>
          <h2>🛒 Kasir</h2>
          <p>Pilih barang dan proses transaksi</p>
        </div>
      </div>

      <div className="cashier-layout">
        {/* Products Panel */}
        <div className="flex flex-col gap-4">
          <div className="product-search">
            <span className="search-icon">🔍</span>
            <input
              id="product-search"
              className="input"
              type="text"
              placeholder="Cari barang (nama / SKU)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="product-grid">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className="product-card"
                onClick={() => addToCart(product)}
                style={{ opacity: product.stock <= 0 ? 0.4 : 1 }}
              >
                <h4>{product.name}</h4>
                <div className="price">{formatCurrency(parseFloat(product.price))}</div>
                <div className="stock">
                  Stok: {product.stock}
                  {product.stock <= 5 && product.stock > 0 && ' ⚠️'}
                  {product.stock <= 0 && ' ❌'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Panel */}
        <div className="cart-panel">
          <div className="cart-header">
            <h3>🛒 Keranjang ({cart.length})</h3>
          </div>

          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="cart-empty">
                <div className="empty-icon">🛒</div>
                <p>Keranjang kosong</p>
                <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Klik produk untuk menambahkan</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.productId} className="cart-item">
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <div className="item-price">{formatCurrency(item.price)} × {item.qty} = {formatCurrency(item.price * item.qty)}</div>
                  </div>
                  <div className="cart-item-actions">
                    <button className="qty-btn" onClick={() => updateQty(item.productId, -1)}>−</button>
                    <span className="qty-value">{item.qty}</span>
                    <button className="qty-btn" onClick={() => updateQty(item.productId, 1)}>+</button>
                    <button className="cart-remove" onClick={() => removeFromCart(item.productId)}>✕</button>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <span className="total-amount">{formatCurrency(totalAmount)}</span>
              </div>

              <div className="input-group mb-4">
                <label htmlFor="payment-amount">Jumlah Bayar</label>
                <input
                  id="payment-amount"
                  className="input"
                  type="number"
                  placeholder="Masukkan jumlah bayar..."
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
                {paymentAmount && parseInt(paymentAmount) >= totalAmount && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600 }}>
                    Kembalian: {formatCurrency(parseInt(paymentAmount) - totalAmount)}
                  </div>
                )}
              </div>

              {error && <div className="login-error mb-4">{error}</div>}

              <button
                id="checkout-button"
                className="btn btn-success btn-block btn-lg"
                onClick={handleCheckout}
                disabled={loading || cart.length === 0}
              >
                {loading ? <span className="spinner" /> : '💳 Bayar Sekarang'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
