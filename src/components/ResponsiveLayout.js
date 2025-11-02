import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/responsive.css';
import { Api } from '../api';

// Layout shows navbar on non-auth pages. Navbar brand links to dashboard.
export default function ResponsiveLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAuth = pathname === '/' || pathname === '/login' || pathname === '/register';
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setUser(Api.getUser() || null);
    // close menu when route changes
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleDoc(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener('click', handleDoc);
    return () => document.removeEventListener('click', handleDoc);
  }, []);

  const handleLogout = async () => {
    try {
      await Api.get('/auth/logout/');
    } catch (err) {
      console.warn('logout API failed', err);
    }
    Api.clearToken();
    Api.clearUser();
    Api.clearUsername();
    setUser(null);
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <div className={`site-root ${isAuth ? 'auth-page' : ''}`}>
      {!isAuth && (
        <header className="site-header">
          <div className="brand"><Link to={user ? '/dashboard' : '/'} className="brand-link text-white text-lg">Drive</Link></div>
          <nav className="main-nav">
            {user ? (
              <div className="user-menu flex items-center gap-2" ref={menuRef}>
                <button 
                  className="user-button" 
                  onClick={() => setMenuOpen((s) => !s)}
                  aria-expanded={menuOpen}
                >
                  {`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username}
                  <svg viewBox="0 0 20 20" fill="currentColor" className="chevron-down" width="16" height="16">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                {menuOpen && (
                  <div className="user-dropdown">
                    <Link to="/myaccount" onClick={() => setMenuOpen(false)}>
                      My Profile
                    </Link>
                    <Link to="/changepassword" onClick={() => setMenuOpen(false)}>
                      Change Password
                    </Link>
                    <button onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-nav">
                <Link to="/">Sign in</Link>
                <Link to="/register">Create account</Link>
              </div>
            )}
          </nav>
      </header>)}

      <main className="site-content">
        <div className="content-container">
          {children}
        </div>
        {!isAuth && (
          <footer className="site-footer">
            © {new Date().getFullYear()} Drive App
          </footer>
        )}
      </main>
    </div>
  );
}
