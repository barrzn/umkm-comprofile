
import { useCallback, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const emptyForm = {
    slot_date: '',
    start_time: '09:00',
    end_time: '11:00',
    fulfillment_type: 'pickup',
    capacity: 10,
    is_available: true,
};

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    if (!date) return '-';

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
}

function getErrorMessage(result) {
    if (result?.errors) {
        return Object.values(result.errors).flat().join(' ');
    }

    return result?.message || 'Terjadi kesalahan. Silakan coba lagi.';
}

function AdminBookingSlots() {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [filterDate, setFilterDate] = useState('');
    const [filterType, setFilterType] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const fetchSlots = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const token = sessionStorage.getItem('admin_token');

            const params = new URLSearchParams();

            if (filterDate) params.set('date', filterDate);
            if (filterType) params.set('fulfillment_type', filterType);

            const query = params.toString();
            const response = await fetch(
                `${API_URL}/admin/booking-slots${query ? `?${query}` : ''}`,
                {
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(getErrorMessage(result));
            }

            setSlots(result.data || []);
        } catch (err) {
            setError(err.message || 'Gagal mengambil data slot booking.');
        } finally {
            setLoading(false);
        }
    }, [filterDate, filterType]);

    useEffect(() => {
        fetchSlots();
    }, [fetchSlots]);

    const openCreateForm = () => {
        setEditingId(null);
        setForm({
            ...emptyForm,
            slot_date: getToday(),
        });
        setNotice('');
        setError('');
        setShowForm(true);
    };

    const openEditForm = (slot) => {
        setEditingId(slot.id);
        setForm({
            slot_date: slot.slot_date,
            start_time: slot.start_time.slice(0, 5),
            end_time: slot.end_time.slice(0, 5),
            fulfillment_type: slot.fulfillment_type,
            capacity: slot.capacity,
            is_available: slot.is_available,
        });
        setNotice('');
        setError('');
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;

        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleFormChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError('');
        setNotice('');

        try {
            const token = sessionStorage.getItem('admin_token');
            const isEditing = editingId !== null;

            const response = await fetch(
                isEditing
                    ? `${API_URL}/admin/booking-slots/${editingId}`
                    : `${API_URL}/admin/booking-slots`,
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        ...form,
                        capacity: Number(form.capacity),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(getErrorMessage(result));
            }

            setNotice(
                isEditing
                    ? 'Slot booking berhasil diperbarui.'
                    : 'Slot booking berhasil ditambahkan.'
            );

            setShowForm(false);
            setEditingId(null);
            setForm(emptyForm);

            await fetchSlots();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleAvailability = async (slot) => {
        setError('');
        setNotice('');

        try {
            const token = sessionStorage.getItem('admin_token');

            const response = await fetch(
                `${API_URL}/admin/booking-slots/${slot.id}`,
                {
                    method: 'PUT',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        slot_date: slot.slot_date,
                        start_time: slot.start_time.slice(0, 5),
                        end_time: slot.end_time.slice(0, 5),
                        fulfillment_type: slot.fulfillment_type,
                        capacity: slot.capacity,
                        is_available: !slot.is_available,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(getErrorMessage(result));
            }

            setNotice(
                slot.is_available
                    ? 'Slot berhasil dinonaktifkan.'
                    : 'Slot berhasil diaktifkan.'
            );

            await fetchSlots();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (slot) => {
        const confirmed = window.confirm(
            `Hapus slot tanggal ${formatDate(slot.slot_date)} pukul ${slot.start_time.slice(0, 5)}?`
        );

        if (!confirmed) return;

        setDeletingId(slot.id);
        setError('');
        setNotice('');

        try {
            const token = sessionStorage.getItem('admin_token');

            const response = await fetch(
                `${API_URL}/admin/booking-slots/${slot.id}`,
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
                throw new Error(getErrorMessage(result));
            }

            setNotice('Slot booking berhasil dihapus.');
            await fetchSlots();
        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const totalSlots = slots.length;
    const activeSlots = slots.filter((slot) => slot.is_available).length;
    const fullSlots = slots.filter(
        (slot) => Number(slot.reserved_count) >= Number(slot.capacity)
    ).length;

    return (
        <section className="admin-booking-slots">
            <div className="booking-admin-heading">
                <div>
                    <span className="section-kicker">PENGELOLAAN JADWAL</span>
                    <h2>Manajemen Slot Booking</h2>
                    <p>
                        Atur jadwal pickup dan delivery serta kapasitas
                        pemesanan pelanggan.
                    </p>
                </div>

                <button
                    type="button"
                    className="booking-primary-button"
                    onClick={openCreateForm}
                >
                    + Tambah Slot
                </button>
            </div>

            <div className="booking-stat-grid">
                <div className="booking-stat-card">
                    <span>Total slot</span>
                    <strong>{totalSlots}</strong>
                </div>

                <div className="booking-stat-card">
                    <span>Slot aktif</span>
                    <strong>{activeSlots}</strong>
                </div>

                <div className="booking-stat-card">
                    <span>Slot penuh</span>
                    <strong>{fullSlots}</strong>
                </div>
            </div>

            {notice && (
                <div className="booking-alert booking-alert-success">
                    {notice}
                </div>
            )}

            {error && (
                <div className="booking-alert booking-alert-error">
                    {error}
                </div>
            )}

            {showForm && (
                <form className="booking-admin-form" onSubmit={handleSubmit}>
                    <div className="booking-form-heading">
                        <div>
                            <h3>
                                {editingId ? 'Edit Slot Booking' : 'Tambah Slot Booking'}
                            </h3>
                            <p>Lengkapi informasi jadwal di bawah ini.</p>
                        </div>
                    </div>

                    <div className="booking-form-grid">
                        <label>
                            Tanggal
                            <input
                                type="date"
                                name="slot_date"
                                value={form.slot_date}
                                min={getToday()}
                                onChange={handleFormChange}
                                required
                            />
                        </label>

                        <label>
                            Jenis pemenuhan
                            <select
                                name="fulfillment_type"
                                value={form.fulfillment_type}
                                onChange={handleFormChange}
                                required
                            >
                                <option value="pickup">Pickup</option>
                                <option value="delivery">Delivery</option>
                            </select>
                        </label>

                        <label>
                            Waktu mulai
                            <input
                                type="time"
                                name="start_time"
                                value={form.start_time}
                                onChange={handleFormChange}
                                required
                            />
                        </label>

                        <label>
                            Waktu selesai
                            <input
                                type="time"
                                name="end_time"
                                value={form.end_time}
                                onChange={handleFormChange}
                                required
                            />
                        </label>

                        <label>
                            Kapasitas pesanan
                            <input
                                type="number"
                                name="capacity"
                                min="1"
                                value={form.capacity}
                                onChange={handleFormChange}
                                required
                            />
                        </label>

                        {editingId !== null && (
                            <label className="booking-checkbox-label">
                                <input
                                    type="checkbox"
                                    name="is_available"
                                    checked={form.is_available}
                                    onChange={handleFormChange}
                                />
                                Slot tersedia untuk pelanggan
                            </label>
                        )}
                    </div>

                    <div className="booking-form-actions">
                        <button
                            type="button"
                            className="booking-secondary-button"
                            onClick={closeForm}
                            disabled={saving}
                        >
                            Batal
                        </button>

                        <button
                            type="submit"
                            className="booking-primary-button"
                            disabled={saving}
                        >
                            {saving ? 'Menyimpan...' : 'Simpan Slot'}
                        </button>
                    </div>
                </form>
            )}

            <div className="booking-admin-toolbar">
                <label>
                    Filter tanggal
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(event) => setFilterDate(event.target.value)}
                    />
                </label>

                <label>
                    Jenis pemenuhan
                    <select
                        value={filterType}
                        onChange={(event) => setFilterType(event.target.value)}
                    >
                        <option value="">Semua jenis</option>
                        <option value="pickup">Pickup</option>
                        <option value="delivery">Delivery</option>
                    </select>
                </label>

                <button
                    type="button"
                    className="booking-secondary-button"
                    onClick={() => {
                        setFilterDate('');
                        setFilterType('');
                    }}
                >
                    Reset Filter
                </button>
            </div>

            {loading ? (
                <p className="booking-loading">Memuat slot booking...</p>
            ) : slots.length === 0 ? (
                <div className="booking-empty">
                    <strong>Belum ada slot booking.</strong>
                    <p>Tambahkan jadwal agar pelanggan dapat memilih waktu pemesanan.</p>
                </div>
            ) : (
                <div className="booking-table-wrapper">
                    <table className="booking-admin-table">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Waktu</th>
                                <th>Pemenuhan</th>
                                <th>Kapasitas</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {slots.map((slot) => {
                                const capacity = Number(slot.capacity);
                                const reserved = Number(slot.reserved_count);
                                const remaining = Math.max(capacity - reserved, 0);
                                const isFull = remaining === 0;

                                return (
                                    <tr key={slot.id}>
                                        <td>{formatDate(slot.slot_date)}</td>

                                        <td>
                                            {slot.start_time.slice(0, 5)}
                                            {' – '}
                                            {slot.end_time.slice(0, 5)}
                                        </td>

                                        <td>
                                            <span className="booking-type">
                                                {slot.fulfillment_type === 'pickup'
                                                    ? 'Pickup'
                                                    : 'Delivery'}
                                            </span>
                                        </td>

                                        <td>
                                            <strong>{reserved}/{capacity}</strong>
                                            <small className="booking-remaining">
                                                {remaining} slot tersisa
                                            </small>
                                        </td>

                                        <td>
                                            <span
                                                className={`booking-status ${
                                                    !slot.is_available
                                                        ? 'inactive'
                                                        : isFull
                                                            ? 'full'
                                                            : 'active'
                                                }`}
                                            >
                                                {!slot.is_available
                                                    ? 'Nonaktif'
                                                    : isFull
                                                        ? 'Penuh'
                                                        : 'Aktif'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="booking-row-actions">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(slot)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleAvailability(slot)}
                                                >
                                                    {slot.is_available
                                                        ? 'Nonaktifkan'
                                                        : 'Aktifkan'}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="booking-delete-button"
                                                    onClick={() => handleDelete(slot)}
                                                    disabled={deletingId === slot.id}
                                                >
                                                    {deletingId === slot.id
                                                        ? 'Menghapus...'
                                                        : 'Hapus'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <p className="booking-admin-footnote">
                Kapasitas terisi dihitung dari data pesanan. Slot yang sudah
                memiliki riwayat pesanan tidak dapat dihapus.
            </p>
        </section>
    );
}

export default AdminBookingSlots;
