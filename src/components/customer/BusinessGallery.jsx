import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../../utils/gsapConfig";

const galleryItems = [
  {
    image: "/images/galeri/proses-memasak.jpg",
    alt: "Proses memasak produk rumahan",
  },
  {
    image: "/images/galeri/bahan-segar.jpg",
    alt: "Bahan makanan segar",
  },
  {
    image: "/images/galeri/produk.jpg",
    alt: "Produk makanan UMKM",
  },
  {
    image: "/images/galeri/pengemasan.jpg",
    alt: "Proses pengemasan produk",
  },
  {
    image: "/images/galeri/dapur.jpg",
    alt: "Suasana dapur produksi",
  },
  {
    image: "/images/galeri/produksi.jpg",
    alt: "Kegiatan produksi makanan",
  },
  {
    image: "/images/galeri/pesanan.jpg",
    alt: "Pesanan pelanggan",
  },
  {
    image: "/images/galeri/aktivitas.jpg",
    alt: "Aktivitas usaha sehari-hari",
  },
];

function BusinessGallery() {
  const [showAll, setShowAll] = useState(false);
  const sectionRef = useRef(null);
  const isFirstRender = useRef(true);

  const visibleItems = showAll ? galleryItems : galleryItems.slice(0, 4);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".simple-gallery-heading > *", {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray(".simple-gallery-item");
      const targets = isFirstRender.current ? items : items.slice(4);

      if (targets.length === 0) return;

      gsap.from(targets, {
        y: 28,
        scale: 0.96,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        clearProps: "transform",
        scrollTrigger: isFirstRender.current
          ? {
              trigger: ".simple-gallery-grid",
              start: "top 84%",
              once: true,
            }
          : undefined,
      });

      isFirstRender.current = false;
    }, sectionRef);

    return () => ctx.revert();
  }, [showAll]);

  return (
    <section ref={sectionRef} className="simple-gallery" id="galeri">
      <div className="simple-gallery-inner">
        <div className="simple-gallery-heading">
          <div>
            <span className="simple-gallery-label">GALERI KAMI</span>

            <h2>
              Cerita di Balik
              <span> Setiap Sajian</span>
            </h2>
          </div>

          <p>
            Dari proses memasak hingga menjadi hidangan lezat, semuanya dibuat
            dengan penuh perhatian.
          </p>
        </div>

        <div className="simple-gallery-grid">
          {visibleItems.map((item, index) => (
            <div className="simple-gallery-item" key={index}>
              <img src={item.image} alt={item.alt} loading="lazy" />
            </div>
          ))}
        </div>

        {galleryItems.length > 4 && (
          <div className="simple-gallery-action">
            <button type="button" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Lihat Lebih Sedikit" : "Lihat Semua Foto"}
              <span>{showAll ? "−" : "+"}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default BusinessGallery;
