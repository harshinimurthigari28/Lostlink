import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, saveSession } from '../api.js';

export default function Auth({ mode, onAuth }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const nav = useNavigate();
  const isReg = mode === 'register';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await api(`/auth/${mode}`, { method: 'POST', body: form });
      saveSession(data); onAuth(data.user); nav('/');
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h2>{isReg ? 'Create your account' : 'Log in'}</h2>
      {isReg && <label>Full name<input required value={form.name} onChange={set('name')} /></label>}
      <label>College email<input type="email" required value={form.email} onChange={set('email')} /></label>
      <label>Password<input type="password" required minLength={6} value={form.password} onChange={set('password')} /></label>
      {err && <p className="error">{err}</p>}
      <button className="btn">{isReg ? 'Sign up' : 'Log in'}</button>
      <p className="muted">{isReg ? <>Already registered? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Sign up</Link></>}</p>
    </form>
  );
}
