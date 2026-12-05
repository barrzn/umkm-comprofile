import { useRef } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";

function ProductCard({ product, onAddToCart }) {
  const buttonRef = useRef(null);
  const iconRef = useRef(null);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(price) || 0);
  };

  const isAvailable =
    product.is_available !== false && product.is_available !== 0;

  const isOutOfStock =
    product.supply_mode === "ready_stock" &&
    Number(product.stock_quantity) <= 0;

  const isDisabled = !isAvailable || isOutOfStock;

  const getImageUrl = (image) => {
    if (!image) return "/images/product-placeholder.png";

    if (image.startsWith("http")) return image;

    const backendUrl = (
      import.meta.env.VITE_API_URL || "/api"
    ).replace(/\/api\/?$/, "");

    const imagePath = image.startsWith("/") ? image : `/storage/${image}`;

    return `${backendUrl}${imagePath}`;
  };

  const handleAddClick = () => {
    if (!prefersReducedMotion() && buttonRef.current) {
      gsap.fromTo(
        buttonRef.current,
        { scale: 0.96 },
        { scale: 1, duration: 0.35, ease: "back.out(2.2)", clearProps: "transform" }
      );

      if (iconRef.current) {
        gsap.fromTo(
          iconRef.current,
          { rotation: 0 },
          { rotation: 90, duration: 0.3, ease: "power2.out", clearProps: "transform" }
        );
      }
    }

    onAddToCart(product);
  };

  return (
    <article className="product-card editorial-product-card">
      <div className="product-card-image editorial-product-image">
        <img
          src={getImageUrl(product.image)}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = "/images/product-placeholder.png";
          }}
        />

        <span className="editorial-product-index">HOMEMADE SELECTION</span>

        {isOutOfStock && (
          <span className="product-stock-badge editorial-stock-badge">
            Stok Habis
          </span>
        )}

        {!isAvailable && !isOutOfStock && (
          <span className="editorial-unavailable-badge">Tidak Tersedia</span>
        )}
      </div>

      <div className="product-card-content editorial-product-content">
        <div className="editorial-product-heading">
          <div className="editorial-product-name-wrap">
            <span className="editorial-product-category">FROM OUR KITCHEN</span>

            <h3>{product.name}</h3>
          </div>

          <span className="product-card-price editorial-product-price">
            {formatPrice(product.price)}
          </span>
        </div>

        {product.description && (
          <p className="product-card-description editorial-product-description">
            {product.description}
          </p>
        )}

        <div className="product-card-meta editorial-product-meta">
          <span>{product.unit || "Porsi"}</span>

          {product.supply_mode === "ready_stock" && (
            <span>Stok: {product.stock_quantity ?? 0}</span>
          )}

          {product.supply_mode === "pre_order" && <span>Pre-order</span>}
        </div>

        <button
          ref={buttonRef}
          type="button"
          className="product-card-button editorial-product-button"
          onClick={handleAddClick}
          disabled={isDisabled}
        >
          <span>
            {isOutOfStock
              ? "Stok Habis"
              : !isAvailable
                ? "Tidak Tersedia"
                : "Tambah ke Keranjang"}
          </span>

          {!isDisabled && (
            <span ref={iconRef} className="editorial-button-icon">
              +
            </span>
          )}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
