import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API, { errorMessage } from '../api';
import AuthBrand from '../components/AuthBrand';
import { useToast } from '../components/ui/Toast';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await API.post('/auth/register', { name, email, password });
      toast.success('Account created — please log in');
      navigate('/login');
    } catch (err) {
      setError(errorMessage(err, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <AuthBrand />
      <div className="auth-side">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h2>Create your account</h2>
          <p className="sub">Takes less than a minute.</p>
          {error && <p className="error">{error}</p>}
          <div>
            <label htmlFor="reg-name">Full name</label>
            <input id="reg-name" placeholder="Arjun Kumar" value={name} minLength={2}
              onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </div>
          <div>
            <label htmlFor="reg-email">Email</label>
            <input id="reg-email" type="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div>
            <label htmlFor="reg-password">Password</label>
            <input id="reg-password" type="password" placeholder="At least 6 characters" value={password} minLength={6}
              onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
          </div>
          <button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
}

export default Register;
