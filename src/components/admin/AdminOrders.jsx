
import { useEffect, useState } from 'react';
import AdminOrderDetail from './AdminOrderDetail';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [status, setStatus] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    const [updatingOrderId, setUpdatingOrderId] = useState(null);
    const [notification, setNotification] = useState(null);

    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [showDetail, setShowDetail] = useState(false);

    // Menghilangkan notifikasi secara otomatis.
    useEffect(() => {
        if (!notification) return;

        const timer = setTimeout(() => {
            setNotification(null);
        }, 4000);

        return () => clearTimeout(timer);
    }, [notification]);

    // Mengambil daftar pesanan.
    useEffect(() => {
        const controller = new AbortController();

        async function fetchOrders() {
            try {
                setLoading(true);
                setError('');

                const token = sessionStorage.getItem('admin_token');

                const params = new URLSearchParams({
                    page: String(page),
                });

                if (status) {
                    params.set('status', status);
                }

                if (search.trim()) {
                    params.set('search', search.trim());
                }

                const response = await fetch(
                    `${API_URL}/admin/orders?${params.toString()}`,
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
                        result.message || 'Gagal mengambil daftar pesanan.'
                    );
                }

                setOrders(result.data.data || []);
                setPagination(result.data);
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

        fetchOrders();

        return () => controller.abort();
    }, [status, search, page]);

    // Mengubah status pesanan.
    async function handleStatusChange(orderId, newStatus) {
        const previousOrder = orders.find(
            (order) => order.id === orderId
        );

        if (!previousOrder || previousOrder.status === newStatus) {
            return;
        }

        try {
            setUpdatingOrderId(orderId);
            setNotification(null);

            const token = sessionStorage.getItem('admin_token');

            const response = await fetch(
                `${API_URL}/admin/orders/${orderId}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Gagal mengubah status pesanan.'
                );
            }

            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order.id === orderId
                        ? { ...order, status: newStatus }
                        : order
                )
            );

            setNotification({
                type: 'success',
                message:
                    result.message ||
                    `Status pesanan berhasil diubah menjadi ${newStatus}.`,
            });
        } catch (err) {
            setNotification({
                type: 'error',
                message: err.message,
            });
        } finally {
            setUpdatingOrderId(null);
        }
    }

    function formatPrice(price) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(price || 0));
    }

    if (showDetail && selectedOrderId) {
        return (
            <AdminOrderDetail
                orderId={selectedOrderId}
                onBack={() => {
                    setShowDetail(false);
                    setSelectedOrderId(null);
                }}
            />
        );
    }

    return (
        <section className="admin-orders">
            <h2>Daftar Pesanan</h2>

            {notification && (
                <div
                    className={`admin-notice admin-notice-${notification.type}`}
                    role={notification.type === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                >
                    <strong>
                        {notification.type === 'success'
                            ? 'Berhasil'
                            : 'Gagal'}
                    </strong>
                    <span>{notification.message}</span>

                    <button
                        type="button"
                        onClick={() => setNotification(null)}
                        aria-label="Tutup notifikasi"
                    >
                        ×
                    </button>
                </div>
            )}

            <div className="order-filters">
                <input
                    type="text"
                    placeholder="Cari nomor pesanan, nama, atau telepon"
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                    }}
                />

                <select
                    value={status}
                    onChange={(event) => {
                        setStatus(event.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">Semua Status</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {loading && <p>Memuat daftar pesanan...</p>}

            {error && (
                <p className="admin-orders-error" role="alert">
                    {error}
                </p>
            )}

            {!loading && !error && orders.length === 0 && (
                <p>Belum ada pesanan ditemukan.</p>
            )}

            {!loading && !error && orders.length > 0 && (
                <>
                    <div className="order-list">
                        {orders.map((order) => (
                            <article className="order-card" key={order.id}>
                                <div className="order-card-header">
                                    <div>
                                        <strong>{order.order_number}</strong>
                                        <p>{order.customer_name}</p>
                                        <small>{order.customer_phone}</small>
                                    </div>

                                    <div>
                                        <select
                                            className="order-status-select"
                                            value={order.status}
                                            disabled={
                                                updatingOrderId === order.id
                                            }
                                            onChange={(event) =>
                                                handleStatusChange(
                                                    order.id,
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value={order.status}>
                                                {order.status.toUpperCase()}
                                            </option>

                                            {(
                                                {
                                                    pending: [
                                                        'confirmed',
                                                        'cancelled',
                                                    ],
                                                    confirmed: [
                                                        'processing',
                                                        'cancelled',
                                                    ],
                                                    processing: [
                                                        'completed',
                                                        'cancelled',
                                                    ],
                                                    completed: [],
                                                    cancelled: [],
                                                }[order.status] || []
                                            ).map((nextStatus) => (
                                                <option
                                                    key={nextStatus}
                                                    value={nextStatus}
                                                >
                                                    {nextStatus.toUpperCase()}
                                                </option>
                                            ))}
                                        </select>

                                        {updatingOrderId === order.id && (
                                            <small>
                                                Menyimpan perubahan...
                                            </small>
                                        )}
                                    </div>
                                </div>

                                <div className="order-card-body">
                                    <p>
                                        <strong>Jenis:</strong>{' '}
                                        {order.fulfillment_type}
                                    </p>

                                    <p>
                                        <strong>Jadwal:</strong>{' '}
                                        {order.schedule_type}
                                    </p>

                                    {order.booking_slot && (
                                        <p>
                                            <strong>Slot:</strong>{' '}
                                            {order.booking_slot.slot_date}{' '}
                                            ({order.booking_slot.start_time}
                                            {' - '}
                                            {order.booking_slot.end_time})
                                        </p>
                                    )}

                                    <p>
                                        <strong>Pembayaran:</strong>{' '}
                                        {order.payment_status}
                                    </p>

                                    <p>
                                        <strong>Total:</strong>{' '}
                                        {formatPrice(order.total_amount)}
                                    </p>
                                </div>

                                <div className="order-card-items">
                                    <strong>Produk dipesan:</strong>

                                    {(order.items || []).map((item) => (
                                        <p key={item.id}>
                                            {item.product_name}
                                            {' x '}
                                            {item.quantity}
                                            {' — '}
                                            {formatPrice(item.subtotal)}
                                        </p>
                                    ))}
                                </div>

                                <div>
                                    <button
                                        type="button"
                                        className="view-order-button"
                                        onClick={() => {
                                            setSelectedOrderId(order.id);
                                            setShowDetail(true);
                                        }}
                                    >
                                        Lihat Detail
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="order-pagination">
                        <button
                            disabled={!pagination?.prev_page_url}
                            onClick={() =>
                                setPage((currentPage) => currentPage - 1)
                            }
                        >
                            Sebelumnya
                        </button>

                        <span>
                            Halaman {pagination?.current_page || 1} dari{' '}
                            {pagination?.last_page || 1}
                        </span>

                        <button
                            disabled={!pagination?.next_page_url}
                            onClick={() =>
                                setPage((currentPage) => currentPage + 1)
                            }
                        >
                            Berikutnya
                        </button>
                    </div>
                </>
            )}
        </section>
    );
}

export default AdminOrders;
