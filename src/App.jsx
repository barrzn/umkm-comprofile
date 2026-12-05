import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from './utils/gsapConfig';

// =============================================
// CUSTOMER COMPONENTS
// =============================================

import Navbar from './components/customer/Navbar';
import HeroAndAbout from './components/customer/HeroAndAbout';
import ProductCatalog from './components/customer/ProductCatalog';
import Cart from './components/customer/Cart';
import Checkout from './components/customer/Checkout';
import OrderTracking from './components/customer/OrderTracking';

// =============================================
// ADMIN COMPONENTS
// =============================================

import AdminLogin from './components/admin/AdminLogin';
import AdminOrders from './components/admin/AdminOrders';
import AdminProducts from './components/admin/AdminProducts';
import AdminDashboardSummary from './components/admin/AdminDashboardSummary';
import AdminBookingSlots from './components/admin/AdminBookingSlots';

// =============================================
// STYLES
// =============================================

import './styles/customer.css';
import './styles/admin.css';

// =============================================
// API CONFIGURATION
// =============================================

const API_URL =
  import.meta.env.VITE_API_URL || '/api';

function App() {
  // =============================================
  // CUSTOMER STATES
  // =============================================

  const [cartItems, setCartItems] = useState([]);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [checkoutKey, setCheckoutKey] = useState(0);
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const customerPageRef = useRef(null);
  const floatingCartRef = useRef(null);
  const prevCartCountRef = useRef(0);

  const cartItemCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  // =============================================
  // ADMIN STATES
  // =============================================

  const [adminCheckError, setAdminCheckError] = useState('');

  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('admin_user'));
    } catch {
      return null;
    }
  });

  const [adminMenu, setAdminMenu] = useState('summary');
  const [isAdminChecking, setIsAdminChecking] = useState(true);

  const validationRequestRef = useRef(0);

  // =============================================
  // CURRENT ROUTE
  // =============================================

  const currentPath = window.location.pathname;
  const isAdminDashboard = currentPath === '/admin/dashboard';

  // =============================================
  // ADMIN SESSION VALIDATION
  // =============================================

  useEffect(() => {
    if (!isAdminDashboard) {
      setIsAdminChecking(false);
      return;
    }

    let isMounted = true;
    const requestId = ++validationRequestRef.current;

    const validateAdmin = async () => {
      setIsAdminChecking(true);
      setAdminCheckError('');

      const token = sessionStorage.getItem('admin_token');

      if (!token) {
        sessionStorage.removeItem('admin_user');

        if (isMounted) {
          setAdminUser(null);
          setIsAdminChecking(false);
        }

        return;
      }

      try {
        const response = await fetch(`${API_URL}/admin/me`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        });

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem('admin_token');
          sessionStorage.removeItem('admin_user');

          if (isMounted) {
            setAdminUser(null);
          }

          return;
        }

        if (!response.ok) {
          throw new Error(
            `Server gagal memvalidasi sesi. HTTP ${response.status}`
          );
        }

        const result = await response.json();

        const user =
          result.user ??
          result.admin ??
          result.data?.user ??
          result.data ??
          result;

        let savedUser = null;

        try {
          savedUser = JSON.parse(
            sessionStorage.getItem('admin_user')
          );
        } catch {
          savedUser = null;
        }

        const verifiedUser =
          user &&
          typeof user === 'object' &&
          (user.id || user.name || user.email)
            ? user
            : savedUser;

        if (!verifiedUser) {
          throw new Error(
            'Token valid, tetapi data administrator tidak ditemukan.'
          );
        }

        if (
          !isMounted ||
          requestId !== validationRequestRef.current
        ) {
          return;
        }

        setAdminUser(verifiedUser);

        sessionStorage.setItem(
          'admin_user',
          JSON.stringify(verifiedUser)
        );
      } catch (error) {
        if (
          !isMounted ||
          requestId !== validationRequestRef.current
        ) {
          return;
        }

        console.error('Validasi admin gagal:', error);
        setAdminCheckError(error.message);
      } finally {
        if (
          isMounted &&
          requestId === validationRequestRef.current
        ) {
          setIsAdminChecking(false);
        }
      }
    };

    validateAdmin();

    const handlePageShow = (event) => {
      if (event.persisted) {
        validateAdmin();
      }
    };

    window.addEventListener('pageshow', handlePageShow);

    return () => {
      isMounted = false;
      validationRequestRef.current++;

      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [isAdminDashboard]);

  // =============================================
  // ADMIN REDIRECT
  // =============================================

  useEffect(() => {
    if (
      isAdminDashboard &&
      !isAdminChecking &&
      !adminUser &&
      !adminCheckError
    ) {
      window.location.replace('/admin/login');
    }
  }, [
    isAdminDashboard,
    isAdminChecking,
    adminUser,
    adminCheckError,
  ]);

  // =============================================
  // TOAST EFFECT
  // =============================================

  useEffect(() => {
    if (!toastMessage) return;

    const timer = setTimeout(() => {
      setToastMessage('');
    }, 2500);

    return () => clearTimeout(timer);
  }, [toastMessage]);

  // =============================================
  // CART DRAWER EFFECT
  // =============================================

  useEffect(() => {
    if (!isOrderDrawerOpen) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOrderDrawerOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOrderDrawerOpen]);

  // =============================================
  // GSAP CONTACT & FOOTER SCROLL ANIMATION
  // =============================================

  useEffect(() => {
    if (
      currentPath === '/admin/login' ||
      isAdminDashboard ||
      currentPath === '/cek-pesanan' ||
      prefersReducedMotion()
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      // Contact section reveal
      gsap.from('.contact-content > *', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.contact-section',
          start: 'top 82%',
          once: true,
        },
      });

      // Footer columns & brand reveal
      gsap.from(
        '.editorial-footer-brand > *, .editorial-footer-column, .editorial-footer-contact',
        {
          y: 30,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.editorial-footer',
            start: 'top 85%',
            once: true,
          },
        }
      );

      // Footer bottom bar reveal
      gsap.from('.editorial-footer-bottom > *', {
        y: 14,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.editorial-footer-bottom',
          start: 'top 95%',
          once: true,
        },
      });

      // Floating cart entrance
      if (floatingCartRef.current) {
        gsap.from(floatingCartRef.current, {
          y: 24,
          scale: 0.9,
          opacity: 0,
          duration: 0.7,
          delay: 0.5,
          ease: 'back.out(1.7)',
          clearProps: 'transform',
        });
      }
    }, customerPageRef);

    return () => ctx.revert();
  }, [currentPath, isAdminDashboard]);

  // Floating cart micro-bounce saat jumlah item bertambah
  useEffect(() => {
    if (
      cartItemCount > prevCartCountRef.current &&
      floatingCartRef.current &&
      !prefersReducedMotion()
    ) {
      gsap.fromTo(
        floatingCartRef.current,
        { scale: 1 },
        {
          scale: 1.12,
          duration: 0.2,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }
    prevCartCountRef.current = cartItemCount;
  }, [cartItemCount]);

  // =============================================
  // ADD TO CART
  // =============================================

  const handleAddToCart = (product) => {
    if (!product) return;

    if (
      product.supply_mode === 'ready_stock' &&
      Number(product.stock_quantity) <= 0
    ) {
      setToastMessage('Maaf, stok produk sedang habis.');
      return;
    }

    const existingItem = cartItems.find(
      (item) => item.id === product.id
    );

    if (
      existingItem &&
      product.supply_mode === 'ready_stock' &&
      existingItem.quantity >= Number(product.stock_quantity)
    ) {
      setToastMessage('Jumlah pesanan sudah mencapai batas stok.');
      return;
    }

    if (orderCompleted) {
      setOrderCompleted(false);
      setCheckoutKey((previous) => previous + 1);
    }

    setCartItems((previous) => {
      const itemExists = previous.find(
        (item) => item.id === product.id
      );

      if (itemExists) {
        return previous.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          quantity: 1,
        },
      ];
    });

    setIsOrderDrawerOpen(true);
    setToastMessage(`${product.name} ditambahkan ke keranjang`);
  };

  // =============================================
  // UPDATE CART QUANTITY
  // =============================================

  const handleUpdateQuantity = (productId, quantity) => {
    const newQuantity = Math.max(1, Number(quantity));

    setCartItems((previous) =>
      previous.map((item) => {
        if (item.id !== productId) return item;

        if (
          item.supply_mode === 'ready_stock' &&
          newQuantity > Number(item.stock_quantity)
        ) {
          setToastMessage('Jumlah melebihi stok yang tersedia.');
          return item;
        }

        return {
          ...item,
          quantity: newQuantity,
        };
      })
    );
  };

  // =============================================
  // REMOVE FROM CART
  // =============================================

  const handleRemoveFromCart = (productId) => {
    setCartItems((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  // =============================================
  // ORDER SUCCESS
  // =============================================

  const handleOrderSuccess = () => {
    setCartItems([]);
    setOrderCompleted(true);
  };

  // =============================================
  // ADMIN LOGIN
  // =============================================

  const handleAdminLogin = (user) => {
    setAdminUser(user);

    sessionStorage.setItem(
      'admin_user',
      JSON.stringify(user)
    );

    window.location.assign('/admin/dashboard');
  };

  // =============================================
  // ADMIN LOGOUT
  // =============================================

  const handleAdminLogout = async () => {
    const token = sessionStorage.getItem('admin_token');

    try {
      if (token) {
        await fetch(`${API_URL}/admin/logout`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache',
          },
          cache: 'no-store',
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      sessionStorage.removeItem('admin_token');
      sessionStorage.removeItem('admin_user');

      setAdminUser(null);

      window.location.replace('/admin/login');
    }
  };

  // =============================================
  // ADMIN LOGIN PAGE
  // =============================================

  if (currentPath === '/admin/login') {
    return <AdminLogin onLogin={handleAdminLogin} />;
  }

  // =============================================
  // ADMIN DASHBOARD PAGE
  // =============================================

  if (isAdminDashboard) {
    if (isAdminChecking) {
      return (
        <div className="admin-auth-loading">
          <p>Memeriksa sesi administrator...</p>
        </div>
      );
    }

    if (adminCheckError) {
      return (
        <div className="admin-auth-loading">
          <div>
            <p>Gagal memeriksa sesi administrator.</p>
            <p>{adminCheckError}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Coba Lagi
            </button>
          </div>
        </div>
      );
    }

    if (!adminUser) {
      return null;
    }

    return (
      <div className="admin-layout">
        {/* SIDEBAR */}
        <aside className="admin-sidebar">
          <div className="admin-brand">
            <span className="admin-brand-icon">U</span>

            <div>
              <strong>UMKM Food</strong>
              <small>Panel Admin</small>
            </div>
          </div>

          <div className="admin-sidebar-label">
            MENU UTAMA
          </div>

          <nav className="admin-navigation">
            <button
              type="button"
              className={adminMenu === 'summary' ? 'active' : ''}
              onClick={() => setAdminMenu('summary')}
            >
              <span>▦</span>
              Ringkasan
            </button>

            <button
              type="button"
              className={adminMenu === 'orders' ? 'active' : ''}
              onClick={() => setAdminMenu('orders')}
            >
              <span>▤</span>
              Pesanan
            </button>

            <button
              type="button"
              className={adminMenu === 'products' ? 'active' : ''}
              onClick={() => setAdminMenu('products')}
            >
              <span>◫</span>
              Produk
            </button>

            <button
              type="button"
              className={adminMenu === 'slots' ? 'active' : ''}
              onClick={() => setAdminMenu('slots')}
            >
              <span>▦</span>
              Jadwal Pesanan
            </button>
          </nav>

          {/* ADMIN PROFILE */}
          <div className="admin-sidebar-bottom">
            <div className="admin-profile">
              <div className="admin-avatar">
                {(adminUser?.name || 'A')
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="admin-profile-info">
                <strong>
                  {adminUser?.name || 'Administrator'}
                </strong>

                <small>Administrator</small>
              </div>
            </div>

            <button
              type="button"
              className="admin-logout-button"
              onClick={handleAdminLogout}
            >
              Keluar dari dashboard
            </button>
          </div>
        </aside>

        {/* MAIN ADMIN CONTENT */}
        <main className="admin-main">
          <header className="admin-topbar">
            <div>
              <span className="admin-topbar-eyebrow">
                  UMKM Food
              </span>

              <h1>
                {adminMenu === 'summary' && 'Ringkasan'}
                {adminMenu === 'orders' && 'Manajemen Pesanan'}
                {adminMenu === 'products' && 'Manajemen Produk'}
                {adminMenu === 'slots' && 'Jadwal Pemesanan'}
              </h1>
            </div>

            <a href="/" className="admin-view-site">
              Lihat Website ↗
            </a>
          </header>

          <div className="admin-content">
            {adminMenu === 'summary' && (
              <AdminDashboardSummary />
            )}

            {adminMenu === 'orders' && (
              <AdminOrders />
            )}

            {adminMenu === 'products' && (
              <AdminProducts />
            )}

            {adminMenu === 'slots' && (
              <AdminBookingSlots />
            )}
          </div>
        </main>
      </div>
    );
  }

  // =============================================
  // ORDER TRACKING PAGE
  // =============================================

  if (currentPath === '/cek-pesanan') {
    return (
      <div className="tracking-page">
        <OrderTracking />
      </div>
    );
  }

  // =============================================
  // CUSTOMER HOMEPAGE
  // =============================================

  return (
    <div ref={customerPageRef} className="customer-page">
      {/* NAVBAR */}
      <Navbar
        cartItemCount={cartItemCount}
        onOpenCart={() => setIsOrderDrawerOpen(true)}
      />

      <main>
        <HeroAndAbout />

        {/* GALLERY DINONAKTIFKAN SEMENTARA */}

        <ProductCatalog
          onAddToCart={handleAddToCart}
        />

        {/* CONTACT */}
        <section className="contact-section" id="kontak">
          <div className="contact-decoration">✳</div>

          <div className="contact-content">
            <span className="section-kicker contact-eyebrow">
              ADA YANG INGIN DITANYAKAN?
            </span>

            <h2>
              Yuk, ngobrol
              <br />
              <em>dengan kami!</em>
            </h2>

            <p>
              Ada pertanyaan tentang menu atau pesanan?
              Kami siap membantu.
            </p>

            <a
              href={`https://wa.me/${(
                import.meta.env.VITE_BUSINESS_WHATSAPP || ''
              ).replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="contact-button"
            >
              Hubungi WhatsApp <span>↗</span>
            </a>
          </div>

          <div className="contact-doodle">♡</div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="editorial-footer">
        <div className="editorial-footer-main">
          <div className="editorial-footer-brand">
            <a href="#beranda" className="editorial-footer-logo">
              <span className="editorial-footer-mark">UF.</span>

              <span>
                <strong>UMKM FOOD</strong>
                <small>HOMEMADE · YOGYAKARTA</small>
              </span>
            </a>

            <h2>
              Good food,
              <br />
              <em>good moments.</em>
            </h2>

            <p>
              Sajian rumahan dengan bahan pilihan dan cita rasa
              yang dibuat dengan sepenuh hati.
            </p>
          </div>

          <div className="editorial-footer-column">
            <span className="editorial-footer-label">EXPLORE</span>
            <a href="#beranda">Beranda</a>
            <a href="#tentang">Cerita Kami</a>
            <a href="#produk">Pilihan Menu</a>
            <a href="/cek-pesanan">Cek Pesanan</a>
          </div>

          <div className="editorial-footer-column">
            <span className="editorial-footer-label">OUR PROMISE</span>
            <p>Bahan pilihan</p>
            <p>Rasa rumahan</p>
            <p>Dibuat dengan hati</p>
            <p>Dari Yogyakarta</p>
          </div>

          <div className="editorial-footer-contact">
            <span className="editorial-footer-label">LET'S GET IN TOUCH</span>

            <p>
              Ingin menikmati sajian rumahan kami?
              Temukan menu favorit dan lakukan pemesanan.
            </p>

            <a href="#produk" className="editorial-footer-cta">
              Jelajahi Menu <span>↗</span>
            </a>
          </div>
        </div>

        <div className="editorial-footer-bottom">
          <span>
            ©2025. All rights reserved.
          </span>

          <span>MADE WITH CARE IN YOGYAKARTA</span>

          <a href="#beranda">Kembali ke atas ↑</a>
        </div>
      </footer>

      {/* CART DRAWER AND CHECKOUT */}
      {isOrderDrawerOpen && (
        <div
          className="order-drawer-overlay"
          onClick={() => setIsOrderDrawerOpen(false)}
        >
          <aside
            className="order-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            {/* DRAWER HEADER */}
            <div className="order-drawer-header">
              <div>
                <span className="section-kicker">
                  PESANAN KAMU
                </span>

                <h2>Keranjang belanja</h2>
              </div>

              <button
                type="button"
                className="drawer-close-button"
                onClick={() => setIsOrderDrawerOpen(false)}
                aria-label="Tutup keranjang"
              >
                ×
              </button>
            </div>

            {/* DRAWER CONTENT */}
            <div className="order-drawer-content">
              {cartItems.length > 0 && (
                <div className="order-cart-panel">
                  <Cart
                    items={cartItems}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemove={handleRemoveFromCart}
                  />
                </div>
              )}

              {(cartItems.length > 0 || orderCompleted) && (
                <div className="order-checkout-panel">
                  <Checkout
                    key={checkoutKey}
                    items={cartItems}
                    onOrderSuccess={handleOrderSuccess}
                  />
                </div>
              )}

              {/* EMPTY CART */}
              {cartItems.length === 0 && !orderCompleted && (
                <div className="empty-cart">
                  <span>🧺</span>

                  <h3>Keranjang masih kosong</h3>

                  <p>
                    Yuk, pilih makanan favoritmu terlebih dahulu.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setIsOrderDrawerOpen(false);

                      document
                        .getElementById('produk')
                        ?.scrollIntoView({
                          behavior: 'smooth',
                        });
                    }}
                  >
                    Lihat Menu
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="order-toast">
          <span>✓</span>
          {toastMessage}
        </div>
      )}

      {/* FLOATING CART */}
      <button
        ref={floatingCartRef}
        type="button"
        className="home-floating-cart"
        onClick={() => setIsOrderDrawerOpen(true)}
        aria-label={`Buka keranjang, ${cartItemCount} item`}
      >
        <span className="home-floating-cart-icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />

            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </span>

        <span className="home-floating-cart-count">
          {cartItemCount}
        </span>
      </button>
    </div>
  );
}

export default App;
