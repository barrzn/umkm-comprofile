import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";

function Cart({ items, onUpdateQuantity, onRemove, onCheckout }) {
  const cartRef = useRef(null);

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(price) || 0);

  const safeItems = Array.isArray(items) ? items : [];

  const total = safeItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (safeItems.length === 0) {
        gsap.from(".cart-empty", {
          y: 18,
          opacity: 0,
          duration: 0.55,
          clearProps: "transform",
        });
      } else {
        gsap.from(".cart-item", {
          x: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.06,
          clearProps: "transform",
        });
      }
    }, cartRef);

    return () => ctx.revert();
  }, [safeItems.length]);

  if (safeItems.length === 0) {
    return (
      <div ref={cartRef} className="cart-section">
        <div className="cart-header">
          <div>
            <span className="cart-eyebrow">PESANAN SAYA</span>
            <h2>Keranjang</h2>
          </div>
        </div>

        <div className="cart-empty">
          <div className="cart-empty-icon">🛍️</div>
          <h3>Keranjang masih kosong</h3>
          <p>Yuk, pilih makanan favoritmu terlebih dahulu.</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={cartRef} className="cart-section">
      <div className="cart-header">
        <div>
          <span className="cart-eyebrow">PESANAN SAYA</span>
          <h2>Keranjang</h2>
          <p>{safeItems.length} jenis produk dipilih</p>
        </div>

        <span className="cart-count">
          {safeItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0)}{" "}
          item
        </span>
      </div>

      <div className="cart-items">
        {safeItems.map((item) => (
          <div className="cart-item" key={item.id}>
            <div className="cart-item-image">
              {item.image ? (
                <img
                  src={
                    item.image.startsWith("http")
                      ? item.image
                      : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "/api"}/storage/${item.image}`
                  }
                  alt={item.name}
                />
              ) : (
                <span>🍱</span>
              )}
            </div>

            <div className="cart-item-info">
              <div className="cart-item-heading">
                <h3>{item.name}</h3>
                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Hapus ${item.name}`}
                  title="Hapus produk"
                >
                  ×
                </button>
              </div>

              <p className="cart-item-price">
                {formatPrice(item.price)} <span>/ {item.unit || "pcs"}</span>
              </p>

              <div className="cart-item-bottom">
                <div className="cart-quantity">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))
                    }
                    disabled={item.quantity <= 1}
                    aria-label="Kurangi jumlah"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    aria-label="Tambah jumlah"
                  >
                    +
                  </button>
                </div>

                <strong className="cart-item-subtotal">
                  {formatPrice(Number(item.price) * Number(item.quantity))}
                </strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-footer">
        <div className="cart-total">
          <span>Total sementara</span>
          <strong>{formatPrice(total)}</strong>
        </div>

        <p className="cart-note">
          Biaya pengiriman, jika ada, akan dihitung saat checkout.
        </p>
      </div>
    </div>
  );
}

export default Cart;
