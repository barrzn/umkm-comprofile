import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";
import ProductCard from "./ProductCard";

const API_URL = import.meta.env.VITE_API_URL || "/api";

function ProductList({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);

  const catalogWrapperRef = useRef(null);
  const hasAnimatedInitial = useRef(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Gagal mengambil data produk.");
        }

        const result = await response.json();

        const productData = Array.isArray(result) ? result : result.data || [];

        setProducts(productData);
      } catch (err) {
        console.error("Product fetch error:", err);
        setError("Produk belum dapat dimuat. Silakan coba beberapa saat lagi.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const visibleProducts = showAll ? products : products.slice(0, 4);

  useEffect(() => {
    if (isLoading || visibleProducts.length === 0 || prefersReducedMotion()) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".editorial-product-card");
      const targets = !hasAnimatedInitial.current ? cards : cards.slice(4);

      if (targets.length === 0) return;

      gsap.from(targets, {
        y: 30,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: !hasAnimatedInitial.current
          ? {
              trigger: ".menu-grid",
              start: "top 85%",
              once: true,
            }
          : undefined,
      });

      hasAnimatedInitial.current = true;
    }, catalogWrapperRef);

    return () => ctx.revert();
  }, [isLoading, showAll, visibleProducts.length]);

  if (isLoading) {
    return (
      <div className="menu-loading">
        <p>Memuat produk...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="menu-empty">
        <p>{error}</p>

        <button type="button" onClick={() => window.location.reload()}>
          Muat Ulang
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="menu-empty">
        <p>Belum ada produk yang tersedia.</p>
      </div>
    );
  }

  return (
    <div ref={catalogWrapperRef} className="menu-catalog">
      <div className="menu-grid">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>

      {products.length > 4 && (
        <div className="menu-show-more">
          <button
            type="button"
            onClick={() => setShowAll((previous) => !previous)}
          >
            {showAll ? "Show Less" : "Show More"}

            <span aria-hidden="true">{showAll ? "↑" : "↓"}</span>
          </button>

          <p>
            Menampilkan {visibleProducts.length} dari {products.length} produk
          </p>
        </div>
      )}
    </div>
  );
}

export default ProductList;
