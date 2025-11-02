import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Api } from '../api';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      // POST the expected registration payload
      const payload = {
        username,
        password,
        email,
        first_name: firstName,
        last_name: lastName,
      };
      const res = await Api.post('/auth/register/', payload);
      console.log('register success', res);
      navigate('/'); // send user to login
    } catch (err) {
      console.error(err);
      setError(err?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-container">
        <div className="auth-left">
          <div className="hero">
            <h2>Create your Drive account</h2>
            <p>Join and start securely storing and accessing your files from anywhere.</p>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-card">
          <h1>Create account</h1>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div>
                <label htmlFor="firstName">First name</label>
                <input id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="lastName">Last name</label>
                <input id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>

            <label htmlFor="username">Username</label>
            <input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />

            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <div className="form-row">
              <div>
                <label htmlFor="password">Password</label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="confirm">Confirm password</label>
                <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
              </div>
            </div>

            {error && <div className="error">{error}</div>}

            <div className="actions">
              <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
              <Link to="/" className="btn-ghost">Sign in</Link>
            </div>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}
