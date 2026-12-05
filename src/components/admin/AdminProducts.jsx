import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const initialForm = {
    name: '',
    slug: '',
    description: '',
    price: '',
    unit: '',
    supply_mode: 'ready_stock',
    storage_type: '',
    stock_quantity: '',
    min_order_qty: '1',
    preparation_time_minutes: '',
    preorder_lead_time_hours: '',
    is_available: true,
    is_active: true,
};

function AdminProducts() {
    const token = sessionStorage.getItem('admin_token');

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [imageFile, setImageFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [search, setSearch] = useState('');

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/admin/products`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal mengambil produk.');
            }

            setProducts(result.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(price || 0));
    };

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const openCreateForm = () => {
        setEditingId(null);
        setFormData({ ...initialForm });
        setImageFile(null);
        setError('');
        setMessage('');
        setShowForm(true);
    };

    const openEditForm = async (productId) => {
        try {
            setError('');
            setMessage('');

            const response = await fetch(`${API_URL}/admin/products/${productId}`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal mengambil detail produk.');
            }

            const product = result.data;

            setEditingId(product.id);
            setFormData({
                name: product.name || '',
                slug: product.slug || '',
                description: product.description || '',
                price: product.price || '',
                unit: product.unit || '',
                supply_mode: product.supply_mode || '',
                storage_type: product.storage_type || '',
                stock_quantity: product.stock_quantity ?? '',
                min_order_qty: product.min_order_qty ?? 1,
                preparation_time_minutes: product.preparation_time_minutes ?? '',
                preorder_lead_time_hours: product.preorder_lead_time_hours ?? '',
                is_available: Boolean(product.is_available),
                is_active: Boolean(product.is_active),
            });

            setImageFile(null);
            setShowForm(true);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                if (key === 'is_available' || key === 'is_active') {
                    data.append(key, value ? '1' : '0');
                } else {
                    data.append(key, value);
                }
            });

            if (imageFile) {
                data.append('image', imageFile);
            }

            const url = editingId
                ? `${API_URL}/admin/products/${editingId}`
                : `${API_URL}/admin/products`;

            // Laravel method spoofing untuk update dengan FormData.
            if (editingId) {
                data.append('_method', 'PUT');
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: data,
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                if (result.errors) {
                    const validationMessages = Object.values(result.errors)
                        .flat()
                        .join('\n');

                    throw new Error(validationMessages);
                }

                throw new Error(result.message || 'Gagal menyimpan produk.');
            }

            setMessage(
                editingId
                    ? 'Produk berhasil diperbarui.'
                    : 'Produk berhasil ditambahkan.'
            );

            setShowForm(false);
            setEditingId(null);
            setFormData({ ...initialForm });
            setImageFile(null);

            await fetchProducts();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (product) => {
        const confirmed = window.confirm(
            `Apakah Anda yakin ingin menghapus produk "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(product.id);
            setError('');
            setMessage('');

            const response = await fetch(`${API_URL}/admin/products/${product.id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal menghapus produk.');
            }

            setMessage('Produk berhasil dihapus.');

            setProducts((current) =>
                current.filter((item) => item.id !== product.id)
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
    );

    const [deletingProductId, setDeletingProductId] = useState(null);
    const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
        `Apakah kamu yakin ingin menghapus produk "${product.name}"?\n\nProduk akan dihapus dari katalog customer.`
    );

    if (!confirmed) return;

    const token = sessionStorage.getItem('admin_token');

    if (!token) {
        alert('Sesi admin tidak ditemukan. Silakan login kembali.');
        return;
    }

    setDeletingProductId(product.id);

    try {
        const response = await fetch(
            `${API_URL}/admin/products/${product.id}`,
            {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Produk gagal dihapus.'
                );
            }

            setProducts((currentProducts) =>
                currentProducts.filter(
                    (item) => item.id !== product.id
                )
            );

            alert(result.message || 'Produk berhasil dihapus.');
        } catch (error) {
            console.error('Delete product error:', error);
            alert(error.message || 'Terjadi kesalahan saat menghapus produk.');
        } finally {
            setDeletingProductId(null);
        }
    };


    return (
        <section className="admin-products">
            <div className="admin-products-header">
                <div>
                    <h2>Manajemen Produk</h2>
                    <p>Kelola produk yang ditampilkan kepada pelanggan.</p>
                </div>

                {!showForm && (
                    <button type="button" onClick={openCreateForm}>
                        + Tambah Produk
                    </button>
                )}
            </div>

            {message && <div className="product-message">{message}</div>}
            {error && <div className="product-error">{error}</div>}

            {showForm ? (
                <form className="product-form" onSubmit={handleSubmit}>
                    <h3>{editingId ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>

                    <div className="product-form-grid">
                        <label>
                            Nama Produk *
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Slug
                            <input
                                name="slug"
                                value={formData.slug}
                                onChange={handleChange}
                                placeholder="Kosongkan untuk dibuat otomatis"
                            />
                        </label>

                        <label>
                            Harga *
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </label>

                        <label>
                            Satuan *
                            <input
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                placeholder="Contoh: pcs, kg, box"
                                required
                            />
                        </label>

                        <label>
                            Supply Mode *
                            <input
                                name="supply_mode"
                                value={formData.supply_mode}
                                onChange={handleChange}
                                placeholder="Contoh: ready_stock"
                                required
                            />
                        </label>

                        <label>
                            Storage Type *
                            <input
                                name="storage_type"
                                value={formData.storage_type}
                                onChange={handleChange}
                                placeholder="Isi sesuai jenis penyimpanan"
                                required
                            />
                        </label>

                        <label>
                            Jumlah Stok
                            <input
                                type="number"
                                name="stock_quantity"
                                value={formData.stock_quantity}
                                onChange={handleChange}
                                min="0"
                            />
                        </label>

                        <label>
                            Minimal Pembelian *
                            <input
                                type="number"
                                name="min_order_qty"
                                value={formData.min_order_qty}
                                onChange={handleChange}
                                min="1"
                                required
                            />
                        </label>

                        <label>
                            Waktu Persiapan (menit)
                            <input
                                type="number"
                                name="preparation_time_minutes"
                                value={formData.preparation_time_minutes}
                                onChange={handleChange}
                                min="0"
                            />
                        </label>

                        <label>
                            Lead Time Preorder (jam)
                            <input
                                type="number"
                                name="preorder_lead_time_hours"
                                value={formData.preorder_lead_time_hours}
                                onChange={handleChange}
                                min="0"
                            />
                        </label>
                    </div>

                    <label className="product-form-full">
                        Deskripsi
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                        />
                    </label>

                    <label className="product-form-full">
                        Gambar Produk
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                setImageFile(event.target.files[0] || null)
                            }
                        />
                        <small>Format JPG, PNG, atau WEBP. Maksimal 2 MB.</small>
                    </label>

                    <div className="product-form-checkboxes">
                        <label>
                            <input
                                type="checkbox"
                                name="is_available"
                                checked={formData.is_available}
                                onChange={handleChange}
                            />
                            Tersedia untuk dipesan
                        </label>

                        <label>
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                            />
                            Aktif ditampilkan
                        </label>
                    </div>

                    <div className="product-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? 'Menyimpan...'
                                : editingId
                                    ? 'Simpan Perubahan'
                                    : 'Tambah Produk'}
                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            disabled={saving}
                            onClick={() => {
                                setShowForm(false);
                                setError('');
                            }}
                        >
                            Batal
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    <div className="products-toolbar">
                        <input
                            type="text"
                            placeholder="Cari nama produk..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />

                        <button type="button" onClick={fetchProducts}>
                            Muat Ulang
                        </button>
                    </div>

                    {loading ? (
                        <p>Memuat produk...</p>
                    ) : filteredProducts.length === 0 ? (
                        <p>Produk tidak ditemukan.</p>
                    ) : (
                        <div className="products-grid">
                            {filteredProducts.map((product) => (
                                <article
                                    className="product-admin-card"
                                    key={product.id}
                                >
                                    {product.image ? (
                                        <img
                                            src={`${API_URL.replace('/api', '')}/storage/${product.image}`}
                                            alt={product.name}
                                        />
                                    ) : (
                                        <div className="product-no-image">
                                            Tidak ada gambar
                                        </div>
                                    )}

                                    <div className="product-admin-info">
                                        <h3>{product.name}</h3>
                                        <p>
                                            {formatPrice(product.price)} / {product.unit}
                                        </p>
                                        <p>
                                            Stok:{' '}
                                            {product.stock_quantity ?? 'Tidak dibatasi'}
                                        </p>
                                        <p>
                                            Status:{' '}
                                            {product.is_active ? 'Aktif' : 'Nonaktif'}
                                        </p>
                                        <p>
                                            Ketersediaan:{' '}
                                            {product.is_available ? 'Tersedia' : 'Tidak tersedia'}
                                        </p>
                                    </div>

                                    <div className="product-admin-actions">
                                        <button
                                            type="button"
                                            onClick={() => openEditForm(product.id)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="admin-product-delete-button"
                                            onClick={() => handleDeleteProduct(product)}
                                            disabled={deletingProductId === product.id}
                                        >
                                            {deletingProductId === product.id
                                                ? 'Menghapus...'
                                                : 'Hapus Produk'}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

export default AdminProducts;