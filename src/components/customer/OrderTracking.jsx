import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const statusLabels = {
  pending: "Menunggu Konfirmasi",
  confirmed: "Pesanan Dikonfirmasi",
  processing: "Sedang Diproses",
  completed: "Pesanan Selesai",
  cancelled: "Pesanan Dibatalkan",
};

const paymentLabels = {
  unpaid: "Belum Dibayar",
  paid: "Sudah Dibayar",
  failed: "Pembayaran Gagal",
  refunded: "Dana Dikembalikan",
};

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatSlotDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
  }).format(new Date(`${value}T00:00:00`));
}

export default function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pageRef = useRef(null);

  // Animasi masuk halaman tracking
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(
        ".tracking-home-button, .tracking-editorial-heading > *, .tracking-search-card, .tracking-bottom-note",
        {
          y: 24,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Animasi hasil pelacakan pesanan & timeline saat order ditemukan
  useEffect(() => {
    if (!order || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".tracking-result", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(
        ".tracking-result-top, .tracking-customer-card, .tracking-content-section",
        {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          delay: 0.1,
          clearProps: "transform",
        }
      );

      gsap.from(".tracking-timeline-item", {
        x: -14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.35,
        clearProps: "transform",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [order]);

  async function handleSearch(event) {
    event.preventDefault();

    const number = orderNumber.trim();

    if (!number) {
      setError("Silakan masukkan nomor pesanan.");
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await fetch(`${API_URL}/orders/track`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          order_number: number,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Pesanan tidak dapat ditemukan.");
      }

      setOrder(result.data);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat mencari pesanan.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setOrder(null);
    setOrderNumber("");
    setError("");
  }

  return (
    <section ref={pageRef} className="order-tracking-page">
      <div className="tracking-editorial-container">
        <a href="/" className="tracking-home-button">
          <span>←</span>
          Kembali ke Halaman Utama
        </a>

        {/* HEADING */}
        <div className="tracking-editorial-heading">
          <span className="tracking-editorial-eyebrow">
            <span className="tracking-eyebrow-line" />
            CUSTOMER SERVICE
            <span className="tracking-eyebrow-line" />
          </span>

          <h1>
            Pesananmu,
            <br />
            <em>kami pantau.</em>
          </h1>

          <p>
            Pantau perjalanan pesananmu dengan mudah. Masukkan nomor pesanan
            untuk melihat informasi dan perkembangan terbaru.
          </p>
        </div>

        {/* SEARCH FORM */}
        <div className="tracking-search-card">
          <div className="tracking-search-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
          </div>

          <div className="tracking-search-heading">
            <span>ORDER TRACKING</span>
            <h2>Cek status pesanan</h2>
            <p>
              Gunakan nomor pesanan yang kamu terima setelah melakukan
              pemesanan.
            </p>
          </div>

          <form className="tracking-search-form" onSubmit={handleSearch}>
            <label htmlFor="order-number">Nomor Pesanan</label>

            <div className="tracking-search-input-group">
              <input
                id="order-number"
                type="text"
                placeholder="Contoh: ORD-20261106154505-NDRKR"
                value={orderNumber}
                onChange={(event) => setOrderNumber(event.target.value)}
              />

              <button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="tracking-spinner" />
                    Mencari...
                  </>
                ) : (
                  <>
                    Cek Pesanan
                    <span>↗</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="tracking-error" role="alert">
              <span>!</span>
              {error}
            </div>
          )}
        </div>

        {/* ORDER RESULT */}
        {order && (
          <div className="tracking-result">
            {/* RESULT HEADER */}
            <div className="tracking-result-top">
              <div>
                <span className="tracking-result-label">ORDER NUMBER</span>

                <h2>{order.order_number}</h2>

                <p>Dibuat pada {formatDate(order.created_at)}</p>
              </div>

              <span className={`tracking-status-badge status-${order.status}`}>
                <span className="tracking-status-dot" />
                {statusLabels[order.status] || order.status}
              </span>
            </div>

            {/* CUSTOMER INFORMATION */}
            <div className="tracking-customer-card">
              <div className="tracking-customer-item">
                <span>Nama Pelanggan</span>
                <strong>{order.customer_name}</strong>
              </div>

              <div className="tracking-customer-item">
                <span>Tanggal Pesanan</span>
                <strong>{formatDate(order.created_at)}</strong>
              </div>
            </div>

            {/* PRODUCT DETAILS */}
            <div className="tracking-content-section">
              <div className="tracking-section-heading">
                <span>01 — YOUR ORDER</span>
                <h3>Detail Produk</h3>
              </div>

              <div className="tracking-product-list">
                {order.items.map((item) => (
                  <div className="tracking-product-item" key={item.id}>
                    <div className="tracking-product-information">
                      <strong>{item.product_name}</strong>

                      <span>
                        {item.quantity} {item.unit} ×{" "}
                        {formatRupiah(item.unit_price)}
                      </span>
                    </div>

                    <strong className="tracking-product-subtotal">
                      {formatRupiah(item.subtotal)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            {/* PAYMENT INFORMATION */}
            <div className="tracking-content-section">
              <div className="tracking-section-heading">
                <span>02 — PAYMENT</span>
                <h3>Informasi Pembayaran</h3>
              </div>

              <div className="tracking-payment-card">
                <div className="tracking-info-row">
                  <span>Subtotal</span>
                  <strong>{formatRupiah(order.subtotal)}</strong>
                </div>

                <div className="tracking-info-row">
                  <span>Biaya Pengiriman</span>
                  <strong>{formatRupiah(order.delivery_fee)}</strong>
                </div>

                <div className="tracking-info-row tracking-total-row">
                  <span>Total Pembayaran</span>
                  <strong>{formatRupiah(order.total_amount)}</strong>
                </div>

                <div className="tracking-info-row">
                  <span>Metode Pembayaran</span>
                  <strong>{order.payment_method}</strong>
                </div>

                <div className="tracking-info-row">
                  <span>Status Pembayaran</span>

                  <strong
                    className={`tracking-payment-status payment-${order.payment_status}`}
                  >
                    {paymentLabels[order.payment_status] ||
                      order.payment_status}
                  </strong>
                </div>
              </div>
            </div>

            {/* SCHEDULE INFORMATION */}
            <div className="tracking-content-section">
              <div className="tracking-section-heading">
                <span>03 — FULFILLMENT</span>
                <h3>Jadwal Pesanan</h3>
              </div>

              <div className="tracking-schedule-card">
                <div className="tracking-info-row">
                  <span>Jenis Pesanan</span>

                  <strong>
                    {order.fulfillment_type === "pickup"
                      ? "Ambil di Tempat"
                      : "Pengiriman"}
                  </strong>
                </div>

                <div className="tracking-info-row">
                  <span>Waktu Pemesanan</span>

                  <strong>
                    {order.schedule_type === "immediate"
                      ? "Segera"
                      : "Terjadwal"}
                  </strong>
                </div>

                {order.booking_slot && (
                  <div className="tracking-info-row">
                    <span>Tanggal dan Jam</span>

                    <strong>
                      {formatSlotDate(order.booking_slot.slot_date)}
                      <br />
                      {order.booking_slot.start_time.slice(0, 5)}
                      {" - "}
                      {order.booking_slot.end_time.slice(0, 5)}
                    </strong>
                  </div>
                )}
              </div>
            </div>

            {/* ORDER HISTORY */}
            <div className="tracking-content-section">
              <div className="tracking-section-heading">
                <span>04 — ORDER JOURNEY</span>
                <h3>Riwayat Pesanan</h3>
              </div>

              <div className="tracking-history-card">
                <div className="tracking-timeline">
                  {order.status_histories.map((history, index) => (
                    <div
                      className="tracking-timeline-item"
                      key={`${history.new_status}-${index}`}
                    >
                      <div className="tracking-timeline-marker">
                        <span className="tracking-timeline-dot" />
                        {index !== order.status_histories.length - 1 && (
                          <span className="tracking-timeline-line" />
                        )}
                      </div>

                      <div className="tracking-timeline-content">
                        <strong>
                          {statusLabels[history.new_status] ||
                            history.new_status}
                        </strong>

                        <span>{formatDate(history.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RESET */}
            <div className="tracking-result-footer">
              <button
                type="button"
                className="tracking-reset-button"
                onClick={handleReset}
              >
                <span>←</span>
                Cek Pesanan Lain
              </button>
            </div>
          </div>
        )}

        {/* BOTTOM NOTE */}
        {!order && !error && (
          <div className="tracking-bottom-note">
            <span>✳</span>
            <p>
              Ada pertanyaan tentang pesananmu?
              <br />
              Kami siap membantu.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
