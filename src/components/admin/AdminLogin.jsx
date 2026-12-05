
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('${API_URL}/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Login gagal. Periksa email dan password.'
        );
      }

      const { token, user } = result.data;

      sessionStorage.setItem('admin_token', token);
      sessionStorage.setItem('admin_user', JSON.stringify(user));

      onLogin(user);
    } catch (error) {
      setErrorMessage(error.message || 'Terjadi kesalahan saat login.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-decoration decoration-one"></div>
      <div className="admin-login-decoration decoration-two"></div>

      <section className="admin-login">
        <div className="admin-login-brand">
          <div className="admin-login-brand-icon">U</div>
          <span>UMKM FOOD</span>
        </div>

        <div className="admin-login-heading">
          <span className="admin-login-kicker">
            ADMINISTRATOR AREA
          </span>

          <h1>Selamat Datang</h1>

          <p>
            Masuk ke dashboard untuk mengelola pesanan,
            produk, dan jadwal pemesanan UMKM.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-login-field">
            <label htmlFor="admin-email">
              Email Admin
            </label>

            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">
              Password
            </label>

            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
            />
          </div>

          {errorMessage && (
            <p className="admin-login-error">
              {errorMessage}
            </p>
          )}

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Memproses...' : 'Masuk ke Dashboard'}
            {!isLoading && <span>→</span>}
          </button>
        </form>

        <div className="admin-login-footer">
          <span></span>
          <p>ADMINISTRATION</p>
          <span></span>
        </div>
      </section>

      <p className="admin-login-copyright">
        ©2025. All rights reserved.
      </p>
    </main>
  );
}


export default AdminLogin;
