import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";
import logo from "../../assets/logo.svg";

function Navbar({ cartItemCount, onOpenCart }) {
  const headerRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(headerRef.current, {
        y: -24,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".editorial-brand, .editorial-nav a, .editorial-header-actions", {
        y: -12,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        delay: 0.15,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <header ref={headerRef} className="customer-header editorial-header">
      <a href="#beranda" className="editorial-brand">
        <span className="editorial-brand-mark">
          <span className="editorial-brand-mark-icon">UF.</span>
        </span>
        <span className="editorial-brand-name">
          <strong>UMKM Food</strong>
        </span>
      </a>

      <nav className="editorial-nav">
        <a href="#beranda">Beranda</a>
        <a href="#tentang">Cerita Kami</a>
        <a href="#produk">Menu</a>
        <a href="#kontak">Kontak</a>
      </nav>

      <div className="editorial-header-actions">
        <a href="/cek-pesanan" className="editorial-track-link">
          Lacak Pesanan <span>↗</span>
        </a>
      </div>
    </header>
  );
}

export default Navbar;
