import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../utils/gsapConfig";
import hero1 from "../../assets/hero1.png";
import hero2 from "../../assets/hero2.png";
import aboutImage from "../../assets/about.png";

function HeroAndAbout() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. HERO ENTRANCE TIMELINE
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      heroTl
        .from(".editorial-hero-topline span", {
          y: 14,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
        })
        .from(
          ".editorial-kicker",
          {
            x: -20,
            opacity: 0,
            duration: 0.65,
          },
          "-=0.35"
        )
        .from(
          ".editorial-hero-copy h1",
          {
            y: 38,
            opacity: 0,
            duration: 0.95,
            ease: "expo.out",
          },
          "-=0.4"
        )
        .from(
          ".editorial-hero-description, .editorial-hero-actions > *, .editorial-hero-footnote",
          {
            y: 22,
            opacity: 0,
            duration: 0.75,
            stagger: 0.1,
            clearProps: "transform",
          },
          "-=0.55"
        )
        .from(
          ".editorial-art-background",
          {
            scale: 0.92,
            opacity: 0,
            duration: 0.9,
          },
          "-=0.85"
        )
        .from(
          ".editorial-image-main",
          {
            y: 36,
            scale: 1.04,
            opacity: 0,
            duration: 1,
            ease: "expo.out",
          },
          "-=0.75"
        )
        .from(
          ".editorial-image-secondary",
          {
            y: 44,
            x: -16,
            opacity: 0,
            duration: 0.9,
          },
          "-=0.7"
        )
        .from(
          ".editorial-art-stamp",
          {
            scale: 0.5,
            rotation: -35,
            opacity: 0,
            duration: 0.8,
            ease: "back.out(1.6)",
          },
          "-=0.6"
        )
        .from(
          ".editorial-art-caption, .editorial-hero-bottom > *",
          {
            y: 14,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
          },
          "-=0.5"
        );

      // Parallax halus pada gambar hero saat scroll
      gsap.to(".editorial-image-main", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: ".editorial-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      gsap.to(".editorial-image-secondary", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: ".editorial-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      // 2. BRAND VALUES STRIP
      gsap.from(".editorial-value-intro, .editorial-value-item", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        scrollTrigger: {
          trigger: ".editorial-values",
          start: "top 85%",
          once: true,
        },
      });

      // 3. ABOUT SECTION
      gsap.from(".editorial-about-heading > *", {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        scrollTrigger: {
          trigger: ".editorial-about",
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".editorial-about-image", {
        y: 36,
        opacity: 0,
        duration: 0.95,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ".editorial-about-content",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".editorial-about-image img", {
        scale: 1.09,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".editorial-about-content",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".editorial-about-text > *", {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        scrollTrigger: {
          trigger: ".editorial-about-text",
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      {/* HERO */}
      <section className="editorial-hero" id="beranda">
        <div className="editorial-hero-topline">
          <span>HOMEMADE FOOD, MADE WITH HEART</span>
          <span>EST. YOGYAKARTA — INDONESIA</span>
        </div>

        <div className="editorial-hero-layout">
          <div className="editorial-hero-copy">
            <div className="editorial-kicker">
              <span className="editorial-kicker-line" />
              CITA RASA RUMAHAN DARI YOGYAKARTA
            </div>

            <h1>
              Rasa yang
              <br />
              selalu ingin
              <br />
              <em>dinikmati.</em>
            </h1>

            <p className="editorial-hero-description">
              Menghadirkan aneka makanan rumahan dengan bahan pilihan, cita rasa
              yang akrab, dan dibuat dengan sepenuh hati.
            </p>

            <div className="editorial-hero-actions">
              <a href="#produk" className="editorial-button-primary">
                Jelajahi Menu <span>↗</span>
              </a>

              <a href="#tentang" className="editorial-text-link">
                Kenali cerita kami
              </a>
            </div>

            <div className="editorial-hero-footnote">
              <span className="editorial-footnote-number">01</span>
              <span>GOOD FOOD. GOOD MOOD. EVERY DAY.</span>
            </div>
          </div>

          <div className="editorial-hero-art">
            <div className="editorial-art-background" />

            <div className="editorial-image-main">
              <img src={hero1} alt="Sajian makanan rumahan" />
            </div>

            <div className="editorial-image-secondary">
              <img src={hero2} alt="Aneka makanan homemade" />
            </div>

            <div className="editorial-art-stamp">
              <span>MADE</span>
              <strong>WITH</strong>
              <span>CARE</span>
            </div>

            <div className="editorial-art-caption">
              <span>01 / OUR SIGNATURE TASTE</span>
              <span>Freshly prepared, thoughtfully served.</span>
            </div>
          </div>
        </div>

        <div className="editorial-hero-bottom">
          <span>RASA RUMAHAN, KUALITAS PILIHAN</span>
          <a href="#tentang">SCROLL TO DISCOVER ↓</a>
          <span>YOGYAKARTA, INDONESIA</span>
        </div>
      </section>

      {/* BRAND VALUES */}
      <section className="editorial-values">
        <div className="editorial-value-intro">
          <span>WHAT MAKES US DIFFERENT</span>
          <strong>Hal sederhana, dibuat dengan sepenuh hati.</strong>
        </div>

        <div className="editorial-value-item">
          <span className="editorial-value-number">01</span>
          <div>
            <h3>Bahan Pilihan</h3>
            <p>Mengutamakan bahan berkualitas untuk setiap sajian.</p>
          </div>
        </div>

        <div className="editorial-value-item">
          <span className="editorial-value-number">02</span>
          <div>
            <h3>Rasa Rumahan</h3>
            <p>Cita rasa akrab yang cocok dinikmati bersama keluarga.</p>
          </div>
        </div>

        <div className="editorial-value-item">
          <span className="editorial-value-number">03</span>
          <div>
            <h3>Pesan Praktis</h3>
            <p>Pilih menu dan pesan dengan mudah melalui website.</p>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="editorial-about" id="tentang">
        <div className="editorial-about-heading">
          <span className="editorial-section-label">
            <span /> A LITTLE STORY ABOUT US
          </span>

          <h2>
            Bukan sekadar
            <br />
            makanan. Ini tentang
            <br />
            <em>rasa dan cerita.</em>
          </h2>
        </div>

        <div className="editorial-about-content">
          <div className="editorial-about-image">
            <img src={aboutImage} alt="Cerita makanan rumahan UMKM Food" />
            <span className="editorial-image-index">FIG. 01 — OUR STORY</span>
          </div>

          <div className="editorial-about-text">
            <span className="editorial-about-small">DIBUAT DENGAN HATI</span>

            <p className="editorial-about-lead">
              Kami percaya bahwa makanan yang baik selalu punya cerita di balik
              setiap rasanya.
            </p>

            <p>
              Berawal dari kecintaan terhadap makanan rumahan, kami menghadirkan
              berbagai pilihan sajian yang dibuat dengan bahan pilihan dan
              perhatian pada setiap prosesnya.
            </p>

            <p>
              Dari abon hingga aneka olahan bakso, setiap produk kami hadir
              untuk menemani momen makan sehari-hari bersama orang-orang
              terdekat.
            </p>

            <a href="#produk" className="editorial-about-link">
              Temukan menu favoritmu <span>↗</span>
            </a>

            <div className="editorial-about-signature">
              <span>MADE WITH CARE</span>
              <strong>From Yogyakarta, with love.</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HeroAndAbout;
