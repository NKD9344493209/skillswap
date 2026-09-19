import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import API, { errorMessage } from '../api';
import AuthBrand from '../components/AuthBrand';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const expired = new URLSearchParams(location.search).get('expired');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);          // save the JWT
      localStorage.setItem('userName', res.data.user.name);   // save name for navbar
      navigate(location.state?.from || '/dashboard');
    } catch (err) {
      setError(errorMessage(err, 'Login failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <AuthBrand />
      <div className="auth-side">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h2>Welcome back</h2>
          <p className="sub">Log in to keep swapping skills.</p>
          {expired && !error && <p className="notice">Your session expired — please log in again.</p>}
          {error && <p className="error">{error}</p>}
          <div>
            <label htmlFor="login-email">Email</label>
            <input id="login-email" type="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div>
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" placeholder="••••••••" value={password}
              onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
          <p>New here? <Link to="/register">Create an account</Link></p>
        </form>
      </div>
    </div>
  );
}

export default Login;
