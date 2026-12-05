import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";
import ProductList from "./ProductList";

function ProductCatalog({ onAddToCart }) {
  const catalogRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(
        ".editorial-catalog-topline, .editorial-catalog-heading > *, .editorial-catalog-divider",
        {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          scrollTrigger: {
            trigger: catalogRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, catalogRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={catalogRef} className="editorial-catalog" id="produk">
      <div className="editorial-catalog-topline">
        <span>02 — THE COLLECTION</span>
        <span>HOMEMADE FOOD SELECTION</span>
      </div>

      <div className="editorial-catalog-heading">
        <div>
          <span className="editorial-section-label">
            <span /> PILIHAN MENU KAMI
          </span>

          <h2>
            Temukan rasa
            <br />
            <em>favoritmu.</em>
          </h2>
        </div>

        <div className="editorial-catalog-description">
          <p>
            Setiap menu punya karakter dan keistimewaannya sendiri. Pilih sajian
            yang paling cocok untuk menemani harimu.
          </p>

          <span>GOOD FOOD IS ALWAYS A GOOD IDEA.</span>
        </div>
      </div>

      <div className="editorial-catalog-divider">
        <span>OUR MENU</span>
        <span>MADE FRESH WITH CARE</span>
      </div>

      <div className="editorial-products">
        <ProductList onAddToCart={onAddToCart} />
      </div>

      <div className="editorial-catalog-footer">
        <span>MADE WITH CARE IN YOGYAKARTA</span>
        <span>END OF COLLECTION — 02</span>
      </div>
    </section>
  );
}

export default ProductCatalog;
