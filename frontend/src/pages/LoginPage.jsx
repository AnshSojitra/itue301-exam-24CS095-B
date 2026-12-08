import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <div className="panel"><h1>You’re signed in</h1><button onClick={() => navigate('/my-parcels')}>Continue to my parcels</button></div>;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const endpoint = isRegistering ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to sign in.');
      if (isRegistering) {
        setIsRegistering(false);
        setMessage('Account created. Sign in with your email and password.');
        return;
      }
      login(data);
      navigate('/book');
    } catch (requestError) {
      setError(requestError.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-panel">
      <p className="eyebrow">SwiftParcel customer portal</p>
      <h1>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
      <p>Book a delivery and follow its journey from hub to destination.</p>
      <form className="form-grid" onSubmit={submit}>
        {isRegistering && (
          <>
            <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          </>
        )}
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required minLength="8" autoComplete={isRegistering ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="notice" role="alert">{error}</p>}
        {message && <p className="success-message" role="status">{message}</p>}
        <button disabled={loading} type="submit">{loading ? 'Please wait…' : isRegistering ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="link-button auth-toggle" type="button" onClick={() => { setError(''); setMessage(''); setIsRegistering(!isRegistering); }}>
        {isRegistering ? 'Already registered? Log in' : 'New to SwiftParcel? Create an account'}
      </button>
    </section>
  );
}
