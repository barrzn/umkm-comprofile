import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";

const API_URL = import.meta.env.VITE_API_URL || '/api';

function Checkout({ items, onOrderSuccess }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    fulfillment_type: "pickup",
    schedule_type: "immediate",
    delivery_address: "",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [order, setOrder] = useState(null);

  const sectionRef = useRef(null);

  const safeItems = Array.isArray(items) ? items : [];

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(price) || 0);

  const total = safeItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const businessWhatsapp = import.meta.env.VITE_BUSINESS_WHATSAPP;

  const whatsappMessage = order
    ? `Halo Admin, saya ingin mengonfirmasi pesanan.
Nomor Pesanan: ${order.order_number}
Total Pembayaran: ${formatPrice(order.total_amount)}
Mohon informasi mengenai langkah pembayaran selanjutnya. Terima kasih.`
    : "";

  const whatsappUrl = businessWhatsapp
    ? `https://wa.me/${businessWhatsapp}?text=${encodeURIComponent(whatsappMessage)}`
    : "";

  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  // Animasi masuk form checkout
  useEffect(() => {
    if (safeItems.length === 0 || order || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".checkout-heading > *", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        clearProps: "transform",
      });

      gsap.from(".checkout-card, .checkout-submit-area", {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        delay: 0.1,
        clearProps: "transform",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [order, safeItems.length]);

  // Animasi reveal field alamat saat pilih Diantar
  useEffect(() => {
    if (formData.fulfillment_type !== "delivery" || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".checkout-address-field", {
        y: -12,
        opacity: 0,
        duration: 0.45,
        clearProps: "transform",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [formData.fulfillment_type]);

  // Animasi reveal field tanggal & jam saat pilih Terjadwal
  useEffect(() => {
    if (formData.schedule_type !== "scheduled" || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".booking-fields", {
        y: -12,
        opacity: 0,
        duration: 0.45,
        clearProps: "transform",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [formData.schedule_type]);

  // Animasi halaman sukses setelah pesanan berhasil dibuat
  useEffect(() => {
    if (!order || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".checkout-success-icon", {
        scale: 0.4,
        opacity: 0,
        duration: 0.65,
        ease: "back.out(2)",
        clearProps: "transform",
      });

      gsap.from(
        ".checkout-success > *:not(.checkout-success-icon)",
        {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          delay: 0.15,
          clearProps: "transform",
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [order]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  useEffect(() => {
    if (formData.schedule_type !== "scheduled" || !selectedDate) {
      setSlots([]);
      setSelectedSlotId("");
      return;
    }

    const controller = new AbortController();

    const fetchSlots = async () => {
      setIsLoadingSlots(true);
      setErrorMessage("");
      setSelectedSlotId("");

      try {
        const params = new URLSearchParams({
          date: selectedDate,
          fulfillment_type: formData.fulfillment_type,
        });

        const response = await fetch(
          `${API_URL}/booking-slots?${params.toString()}`,
          {
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil slot booking.");
        }

        setSlots(result.data || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setErrorMessage(error.message);
          setSlots([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingSlots(false);
        }
      }
    };

    fetchSlots();

    return () => controller.abort();
  }, [selectedDate, formData.fulfillment_type, formData.schedule_type]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      formData.schedule_type === "scheduled" &&
      (!selectedDate || !selectedSlotId)
    ) {
      setErrorMessage("Silakan pilih tanggal dan jam booking terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...formData,
          booking_slot_id:
            formData.schedule_type === "scheduled"
              ? Number(selectedSlotId)
              : null,
          items: safeItems.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          const messages = Object.values(result.errors).flat().join(" ");

          throw new Error(messages);
        }

        throw new Error(result.message || "Pesanan gagal dibuat.");
      }

      setOrder(result.data);

      if (onOrderSuccess) {
        onOrderSuccess();
      }
    } catch (error) {
      setErrorMessage(error.message || "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (order) {
    return (
      <section ref={sectionRef} className="checkout-section checkout-success">
        <div className="checkout-success-icon">✓</div>

        <span className="checkout-eyebrow">PESANAN BERHASIL</span>

        <h2>Terima kasih sudah memesan!</h2>

        <p className="checkout-success-description">
          Pesanan kamu sudah berhasil kami terima. Silakan simpan nomor pesanan
          berikut untuk keperluan pengecekan.
        </p>

        <div className="checkout-success-card">
          <span className="checkout-muted-label">Nomor Pesanan</span>

          <h3>{order.order_number}</h3>

          <div className="checkout-success-divider" />

          <div className="checkout-success-row">
            <span>Status Pesanan</span>
            <strong>{order.status}</strong>
          </div>

          <div className="checkout-success-row">
            <span>Status Pembayaran</span>
            <strong>{order.payment_status}</strong>
          </div>

          <div className="checkout-success-total">
            <span>Total Pembayaran</span>
            <strong>{formatPrice(order.total_amount)}</strong>
          </div>
        </div>

        <p className="checkout-success-help">
          Untuk informasi pembayaran selanjutnya, silakan hubungi admin melalui
          WhatsApp.
        </p>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-button"
          >
            Hubungi Admin melalui WhatsApp
          </a>
        ) : (
          <p className="checkout-error">
            Nomor WhatsApp bisnis belum dikonfigurasi.
          </p>
        )}
      </section>
    );
  }

  if (safeItems.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="checkout-section">
      <div className="checkout-heading">
        <span className="checkout-eyebrow">SELESAIKAN PESANAN</span>

        <h2>Checkout</h2>

        <p>
          Lengkapi informasi berikut agar pesanan kamu bisa segera kami proses.
        </p>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          <div className="checkout-card">
            <div className="checkout-card-heading">
              <div className="checkout-step-number">01</div>

              <div>
                <h3>Ringkasan Pesanan</h3>
                <p>Periksa kembali menu pilihan kamu.</p>
              </div>
            </div>

            <div className="checkout-items">
              {safeItems.map((item) => (
                <div className="checkout-item" key={item.id}>
                  <div className="checkout-item-info">
                    <strong>{item.name}</strong>
                    <span>
                      {item.quantity} × {formatPrice(item.price)}
                    </span>
                  </div>

                  <strong className="checkout-item-price">
                    {formatPrice(Number(item.price) * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-total">
              <div>
                <span>Total Belanja</span>
                <small>{safeItems.length} jenis produk</small>
              </div>

              <strong>{formatPrice(total)}</strong>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="checkout-card">
              <div className="checkout-card-heading">
                <div className="checkout-step-number">02</div>

                <div>
                  <h3>Informasi Pelanggan</h3>
                  <p>Isi informasi untuk menghubungi kamu.</p>
                </div>
              </div>

              <div className="checkout-fields">
                <div className="checkout-field">
                  <label htmlFor="customer_name">
                    Nama Lengkap
                    <span>*</span>
                  </label>

                  <input
                    id="customer_name"
                    name="customer_name"
                    type="text"
                    value={formData.customer_name}
                    onChange={handleChange}
                    placeholder="Contoh: Siti Aminah"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="customer_phone">
                    Nomor WhatsApp
                    <span>*</span>
                  </label>

                  <input
                    id="customer_phone"
                    name="customer_phone"
                    type="tel"
                    value={formData.customer_phone}
                    onChange={handleChange}
                    placeholder="Contoh: 081234567890"
                    autoComplete="tel"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="customer_email">
                    Email
                    <small>Opsional</small>
                  </label>

                  <input
                    id="customer_email"
                    name="customer_email"
                    type="email"
                    value={formData.customer_email}
                    onChange={handleChange}
                    placeholder="nama@email.com"
                    autoComplete="email"
                  />
                </div>
              </div>
            </div>

            <div className="checkout-card">
              <div className="checkout-card-heading">
                <div className="checkout-step-number">03</div>

                <div>
                  <h3>Pengambilan Pesanan</h3>
                  <p>Pilih cara pesanan kamu diterima.</p>
                </div>
              </div>

              <div className="checkout-choice-grid">
                <label
                  className={`checkout-choice ${
                    formData.fulfillment_type === "pickup" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfillment_type"
                    value="pickup"
                    checked={formData.fulfillment_type === "pickup"}
                    onChange={handleChange}
                  />

                  <span className="checkout-choice-icon">🏠</span>

                  <span className="checkout-choice-text">
                    <strong>Ambil Sendiri</strong>
                    <small>Pickup di tempat kami</small>
                  </span>

                  <span className="checkout-choice-check">✓</span>
                </label>

                <label
                  className={`checkout-choice ${
                    formData.fulfillment_type === "delivery" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfillment_type"
                    value="delivery"
                    checked={formData.fulfillment_type === "delivery"}
                    onChange={handleChange}
                  />

                  <span className="checkout-choice-icon">🛵</span>

                  <span className="checkout-choice-text">
                    <strong>Diantar</strong>
                    <small>Pesanan dikirim ke alamatmu</small>
                  </span>

                  <span className="checkout-choice-check">✓</span>
                </label>
              </div>

              {formData.fulfillment_type === "delivery" && (
                <div className="checkout-field checkout-address-field">
                  <label htmlFor="delivery_address">
                    Alamat Pengiriman
                    <span>*</span>
                  </label>

                  <textarea
                    id="delivery_address"
                    name="delivery_address"
                    value={formData.delivery_address}
                    onChange={handleChange}
                    placeholder="Nama jalan, nomor rumah, kelurahan, kecamatan, dan patokan..."
                    rows={3}
                    required
                  />
                </div>
              )}
            </div>

            <div className="checkout-card">
              <div className="checkout-card-heading">
                <div className="checkout-step-number">04</div>

                <div>
                  <h3>Waktu Pesanan</h3>
                  <p>Tentukan kapan pesanan ingin diterima.</p>
                </div>
              </div>

              <div className="checkout-choice-grid">
                <label
                  className={`checkout-choice ${
                    formData.schedule_type === "immediate" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="schedule_type"
                    value="immediate"
                    checked={formData.schedule_type === "immediate"}
                    onChange={handleChange}
                  />

                  <span className="checkout-choice-icon">⚡</span>

                  <span className="checkout-choice-text">
                    <strong>Pesanan Langsung</strong>
                    <small>Diproses secepatnya</small>
                  </span>

                  <span className="checkout-choice-check">✓</span>
                </label>

                <label
                  className={`checkout-choice ${
                    formData.schedule_type === "scheduled" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="schedule_type"
                    value="scheduled"
                    checked={formData.schedule_type === "scheduled"}
                    onChange={handleChange}
                  />

                  <span className="checkout-choice-icon">📅</span>

                  <span className="checkout-choice-text">
                    <strong>Pesanan Terjadwal</strong>
                    <small>Pilih tanggal dan jam</small>
                  </span>

                  <span className="checkout-choice-check">✓</span>
                </label>
              </div>

              {formData.schedule_type === "scheduled" && (
                <div className="booking-fields">
                  <div className="checkout-field">
                    <label htmlFor="booking_date">
                      Tanggal Pesanan
                      <span>*</span>
                    </label>

                    <input
                      id="booking_date"
                      type="date"
                      min={today}
                      value={selectedDate}
                      onChange={(event) => setSelectedDate(event.target.value)}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="booking_slot">
                      Jam Booking
                      <span>*</span>
                    </label>

                    {isLoadingSlots ? (
                      <div className="checkout-slot-message">
                        <span className="checkout-loader" />
                        Mencari jadwal yang tersedia...
                      </div>
                    ) : selectedDate && slots.length === 0 ? (
                      <p className="checkout-info">
                        Belum ada jadwal tersedia pada tanggal ini. Silakan
                        pilih tanggal lain.
                      </p>
                    ) : (
                      <select
                        id="booking_slot"
                        value={selectedSlotId}
                        onChange={(event) =>
                          setSelectedSlotId(event.target.value)
                        }
                        required
                        disabled={!selectedDate || slots.length === 0}
                      >
                        <option value="">Pilih jam booking</option>

                        {slots.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            {slot.start_time.slice(0, 5)}
                            {" - "}
                            {slot.end_time.slice(0, 5)}
                            {" · "}
                            {slot.capacity - slot.reserved_count}
                            {" slot tersisa"}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="checkout-card">
              <div className="checkout-card-heading">
                <div className="checkout-step-number">05</div>

                <div>
                  <h3>Catatan Pesanan</h3>
                  <p>Tambahkan permintaan khusus jika ada.</p>
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="notes">
                  Catatan
                  <small>Opsional</small>
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Contoh: Jangan terlalu pedas, atau ada catatan lainnya..."
                  rows={3}
                />
              </div>
            </div>

            {errorMessage && (
              <div className="checkout-error" role="alert">
                <strong>Pesanan belum dapat diproses</strong>
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="checkout-submit-area">
              <div className="checkout-submit-total">
                <span>Total yang harus dibayar</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <button
                type="submit"
                className="checkout-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sedang Memproses..." : "Buat Pesanan Sekarang"}
              </button>

              <p className="checkout-secure-note">
                Pastikan informasi pesanan sudah benar sebelum melanjutkan.
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
