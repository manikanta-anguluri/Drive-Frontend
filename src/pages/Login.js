import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Api } from '../api';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await Api.post('/auth/login/', { identifier, password });
      // Attempt to extract token and username from common response shapes
      let token = null;
      if (!res) token = null;
      else if (typeof res === 'string') token = res;
      else token = res.token || res.key || res.auth_token || res.access || res.token_key;


      const username = res?.user?.username || res?.username || identifier;

      if (token) Api.setToken(token);
      if (username) Api.setUsername(username);

      // store full user object if provided by backend
      if (res?.user) {
        Api.setUser(res.user);
      } else if (res && typeof res === 'object' && (res.first_name || res.last_name || res.email)) {
        // some backends return user fields at top level
        Api.setUser(res);
      }

      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-container">
        <div className="auth-left">
          <div className="hero">
            <h2>Fast, secure cloud storage</h2>
            <p>Access your files from anywhere. Built with speed and privacy in mind.</p>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-card">
          <h1>Sign in</h1>
          <form onSubmit={handleSubmit}>
            <label htmlFor="identifier">Username or Email</label>
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <div className="error">{error}</div>}

            <div className="actions">
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
              <Link to="/register" className="btn-ghost">Create account</Link>
            </div>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}
