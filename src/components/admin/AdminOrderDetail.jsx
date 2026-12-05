import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function formatPrice(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
}

function formatDate(value) {
    if (!value) return '-';

    return new Date(value).toLocaleString('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
    });
}

function getOrderStatusClass(status) {
    const normalized = String(status || '').toLowerCase();
    if (['confirmed', 'completed', 'active'].includes(normalized)) {
        return 'status-confirmed';
    }
    if (['processing', 'ready'].includes(normalized)) {
        return 'status-processing';
    }
    if (['cancelled', 'failed'].includes(normalized)) {
        return 'status-cancelled';
    }
    return 'status-pending';
}

export default function AdminOrderDetail({ orderId, onBack }) {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    // Menghilangkan notifikasi secara otomatis.
    useEffect(() => {
        if (!notification) return;

        const timer = setTimeout(() => {
            setNotification(null);
        }, 4000);

        return () => clearTimeout(timer);
    }, [notification]);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchOrder() {
            try {
                setLoading(true);
                setError('');

                const token = sessionStorage.getItem('admin_token');

                const response = await fetch(
                    `${API_URL}/admin/orders/${orderId}`,
                    {
                        headers: {
                            Accept: 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        signal: controller.signal,
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || 'Gagal mengambil detail pesanan.'
                    );
                }

                setOrder(result.data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchOrder();

        return () => controller.abort();
    }, [orderId]);

    // Konfirmasi pembayaran.
    async function handleConfirmPayment() {
        const confirmed = window.confirm(
            'Apakah kamu yakin ingin mengonfirmasi pembayaran pesanan ini?'
        );

        if (!confirmed) return;

        try {
            setPaymentLoading(true);
            setNotification(null);

            const token = sessionStorage.getItem('admin_token');

            const response = await fetch(
                `${API_URL}/admin/orders/${orderId}/payment-status`,
                {
                    method: 'PATCH',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        payment_status: 'paid',
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Gagal mengonfirmasi pembayaran.'
                );
            }

            setOrder((previousOrder) => ({
                ...previousOrder,
                payment_status:
                    result.data?.payment_status || 'paid',
            }));

            setNotification({
                type: 'success',
                message:
                    result.message || 'Pembayaran berhasil dikonfirmasi.',
            });
        } catch (err) {
            setNotification({
                type: 'error',
                message: err.message,
            });
        } finally {
            setPaymentLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="loading-state">
                Memuat detail pesanan...
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-summary-error">
                <p role="alert">{error}</p>
                <button type="button" onClick={onBack}>
                    ← Kembali ke daftar pesanan
                </button>
            </div>
        );
    }

    if (!order) return null;

    const canConfirmPayment =
        order.payment_status === 'unpaid' &&
        order.status !== 'cancelled';

    return (
        <section className="admin-order-detail">
            <div className="detail-topbar">
                <button
                    type="button"
                    className="detail-back-button"
                    onClick={onBack}
                >
                    ← Kembali ke daftar pesanan
                </button>
            </div>

            {notification && (
                <div
                    className={`admin-notice admin-notice-${notification.type}`}
                    role={notification.type === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                >
                    <div className="admin-notice-content">
                        <strong>
                            {notification.type === 'success'
                                ? 'Berhasil'
                                : 'Gagal'}
                        </strong>
                        <span>{notification.message}</span>
                    </div>

                    <button
                        type="button"
                        className="admin-notice-close"
                        onClick={() => setNotification(null)}
                        aria-label="Tutup notifikasi"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Header Utama Pesanan */}
            <div className="detail-card detail-header-card">
                <div>
                    <span className="detail-kicker">DETAIL PESANAN</span>
                    <h2>{order.order_number}</h2>
                    <p className="detail-meta">
                        Dibuat: {formatDate(order.created_at)}
                    </p>
                </div>

                <div className="detail-header-badges">
                    <span
                        className={`status-badge ${getOrderStatusClass(
                            order.status
                        )}`}
                    >
                        {order.status}
                    </span>
                    <span
                        className={`payment-badge ${
                            order.payment_status === 'paid'
                                ? 'status-paid'
                                : 'status-unpaid'
                        }`}
                    >
                        {order.payment_status === 'paid'
                            ? 'Sudah Dibayar'
                            : 'Belum Dibayar'}
                    </span>
                </div>
            </div>

            {/* Grid 2 Kolom */}
            <div className="detail-layout-grid">
                {/* Kolom Kiri: Produk, Pelanggan, Pengiriman, Catatan */}
                <div className="detail-column">
                    <div className="detail-card">
                        <h3>Daftar Produk</h3>

                        <div className="detail-items-list">
                            {(order.items || []).map((item) => (
                                <div className="detail-item" key={item.id}>
                                    <div className="detail-item-info">
                                        <strong>{item.product_name}</strong>
                                        <p>
                                            {item.quantity} {item.unit} ×{' '}
                                            {formatPrice(item.unit_price)}
                                        </p>
                                        {item.notes && (
                                            <small className="detail-item-note">
                                                Catatan: {item.notes}
                                            </small>
                                        )}
                                    </div>

                                    <strong className="detail-item-price">
                                        {formatPrice(item.subtotal)}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="detail-card">
                        <h3>Informasi Pelanggan & Pengiriman</h3>

                        <div className="detail-info-grid">
                            <div className="detail-info-group">
                                <span className="detail-field-label">
                                    NAMA PELANGGAN
                                </span>
                                <p>{order.customer_name}</p>
                            </div>

                            <div className="detail-info-group">
                                <span className="detail-field-label">
                                    TELEPON
                                </span>
                                <p>{order.customer_phone}</p>
                            </div>

                            <div className="detail-info-group">
                                <span className="detail-field-label">
                                    EMAIL
                                </span>
                                <p>{order.customer_email || '-'}</p>
                            </div>

                            <div className="detail-info-group">
                                <span className="detail-field-label">
                                    JENIS PEMENUHAN
                                </span>
                                <p>{order.fulfillment_type}</p>
                            </div>

                            <div className="detail-info-group">
                                <span className="detail-field-label">
                                    JENIS PESANAN
                                </span>
                                <p>{order.schedule_type}</p>
                            </div>

                            {order.booking_slot && (
                                <div className="detail-info-group">
                                    <span className="detail-field-label">
                                        JADWAL PENGAMBILAN / KIRIM
                                    </span>
                                    <p>
                                        {order.booking_slot.slot_date} (
                                        {order.booking_slot.start_time} -{' '}
                                        {order.booking_slot.end_time})
                                    </p>
                                </div>
                            )}

                            {order.fulfillment_type === 'delivery' && (
                                <div className="detail-info-group detail-info-full">
                                    <span className="detail-field-label">
                                        ALAMAT PENGIRIMAN
                                    </span>
                                    <p>{order.delivery_address || '-'}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="detail-card">
                        <h3>Catatan Pelanggan</h3>
                        <p className="detail-notes-box">
                            {order.notes || 'Tidak ada catatan.'}
                        </p>
                    </div>
                </div>

                {/* Kolom Kanan: Pembayaran & Riwayat */}
                <div className="detail-column">
                    <div className="detail-card">
                        <h3>Informasi Pembayaran</h3>

                        <div className="detail-payment-rows">
                            <div className="detail-payment-row">
                                <span>Subtotal</span>
                                <strong>{formatPrice(order.subtotal)}</strong>
                            </div>
                            <div className="detail-payment-row">
                                <span>Biaya pengiriman</span>
                                <strong>
                                    {formatPrice(order.delivery_fee)}
                                </strong>
                            </div>
                            <div className="detail-payment-row">
                                <span>Metode pembayaran</span>
                                <strong>{order.payment_method}</strong>
                            </div>
                            <div className="detail-payment-row">
                                <span>Status pembayaran</span>
                                <span
                                    className={`payment-badge ${
                                        order.payment_status === 'paid'
                                            ? 'status-paid'
                                            : 'status-unpaid'
                                    }`}
                                >
                                    {order.payment_status === 'paid'
                                        ? 'Sudah Dibayar'
                                        : 'Belum Dibayar'}
                                </span>
                            </div>
                        </div>

                        <div className="detail-total-row">
                            <span>Total Pembayaran</span>
                            <strong>{formatPrice(order.total_amount)}</strong>
                        </div>

                        {canConfirmPayment && (
                            <button
                                type="button"
                                className="detail-confirm-button"
                                onClick={handleConfirmPayment}
                                disabled={paymentLoading}
                            >
                                {paymentLoading
                                    ? 'Memproses...'
                                    : 'Konfirmasi Pembayaran'}
                            </button>
                        )}

                        {order.payment_status === 'paid' && (
                            <p className="detail-status-note detail-status-note-success">
                                Pembayaran sudah dikonfirmasi.
                            </p>
                        )}

                        {order.status === 'cancelled' &&
                            order.payment_status === 'unpaid' && (
                                <p className="detail-status-note detail-status-note-danger">
                                    Pesanan dibatalkan. Pembayaran tidak dapat
                                    dikonfirmasi.
                                </p>
                            )}
                    </div>

                    <div className="detail-card">
                        <h3>Riwayat Pembayaran</h3>

                        {(order.payment_status_histories || []).length > 0 ? (
                            <div className="detail-history-list">
                                {order.payment_status_histories.map(
                                    (history) => (
                                        <div
                                            className="detail-history"
                                            key={history.id}
                                        >
                                            <strong>
                                                {history.old_payment_status ===
                                                'unpaid'
                                                    ? 'Belum Dibayar'
                                                    : history.old_payment_status}
                                                {' → '}
                                                {history.new_payment_status ===
                                                'paid'
                                                    ? 'Sudah Dibayar'
                                                    : history.new_payment_status}
                                            </strong>
                                            <p>
                                                {formatDate(history.created_at)}
                                            </p>
                                            <small>
                                                Admin:{' '}
                                                {history.changed_by?.name ||
                                                    'Sistem'}
                                            </small>
                                        </div>
                                    )
                                )}
                            </div>
                        ) : (
                            <p className="detail-empty-text">
                                Belum ada riwayat pembayaran.
                            </p>
                        )}
                    </div>

                    <div className="detail-card">
                        <h3>Riwayat Status</h3>

                        {(order.status_histories || []).length > 0 ? (
                            <div className="detail-history-list">
                                {order.status_histories.map((history) => (
                                    <div
                                        className="detail-history"
                                        key={history.id}
                                    >
                                        <strong>
                                            {history.old_status ||
                                                'Pesanan dibuat'}
                                            {' → '}
                                            {history.new_status}
                                        </strong>
                                        <p>{formatDate(history.created_at)}</p>
                                        <small>
                                            Admin:{' '}
                                            {history.changed_by?.name ||
                                                'Sistem'}
                                        </small>
                                        {history.notes && (
                                            <p className="detail-history-note">
                                                Catatan: {history.notes}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="detail-empty-text">
                                Belum ada riwayat status.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}