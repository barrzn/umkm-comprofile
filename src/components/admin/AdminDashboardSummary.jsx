
import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const summaryItems = [
    { key: 'total_orders', label: 'Total Pesanan', color: 'blue' },
    { key: 'pending_orders', label: 'Menunggu Konfirmasi', color: 'orange' },
    { key: 'processing_orders', label: 'Sedang Diproses', color: 'purple' },
    { key: 'completed_orders', label: 'Pesanan Selesai', color: 'green' },
    { key: 'unpaid_orders', label: 'Menunggu Pembayaran', color: 'red' },
];

export default function AdminDashboardSummary() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function fetchSummary() {
            try {
                const token = sessionStorage.getItem('admin_token');

                const response = await fetch(
                    `${API_URL}/admin/dashboard/summary`,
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
                        result.message || 'Gagal mengambil ringkasan dashboard.'
                    );
                }

                setSummary(result.data);
                setError('');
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

        fetchSummary();

        return () => controller.abort();
    }, []);

    if (loading) {
        return <p>Memuat ringkasan dashboard...</p>;
    }

    if (error) {
        return (
            <div className="dashboard-summary-error">
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>
                    Coba Lagi
                </button>
            </div>
        );
    }

    return (
        <section className="dashboard-summary">
            <div className="dashboard-summary-heading">
                <div>
                    <h2>Ringkasan Pesanan</h2>
                    <p>Pantau aktivitas pesanan UMKM kamu.</p>
                </div>
            </div>

            <div className="dashboard-summary-grid">
                {summaryItems.map((item) => (
                    <article
                        className={`dashboard-summary-card ${item.color}`}
                        key={item.key}
                    >
                        <div className="dashboard-summary-card-top">
                            <span>{item.label}</span>
                        </div>

                        <strong>
                            {summary?.[item.key] ?? 0}
                        </strong>
                    </article>
                ))}
            </div>
        </section>
    );
}
