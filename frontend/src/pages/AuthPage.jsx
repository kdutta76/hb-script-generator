import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../hooks/useAuth.jsx';

const S = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,58,237,0.18) 0%, transparent 70%), var(--bg-deep)',
    padding: '24px',
  },
  card: {
    width: '100%', maxWidth: '440px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '48px 40px',
    animation: 'fadeUp 0.4s ease',
  },
  logo: {
    textAlign: 'center', marginBottom: '8px',
    fontFamily: 'var(--font-display)', fontSize: '22px', color: 'var(--text-primary)',
    letterSpacing: '-0.3px',
  },
  logoAccent: { color: 'var(--purple)' },
  tagline: {
    textAlign: 'center', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase',
    color: 'var(--text-muted)', marginBottom: '36px',
  },
  tabs: { display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '28px' },
  tab: (active) => ({
    flex: 1, padding: '10px', textAlign: 'center', fontSize: '13px', letterSpacing: '1.5px',
    textTransform: 'uppercase', cursor: 'pointer', border: 'none', background: 'transparent',
    color: active ? 'var(--purple)' : 'var(--text-muted)',
    borderBottom: active ? '2px solid var(--purple)' : '2px solid transparent',
    marginBottom: '-1px', transition: 'all 0.2s', fontFamily: 'var(--font-body)',
  }),
  label: {
    display: 'block', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase',
    color: 'var(--text-muted)', marginBottom: '8px',
  },
  input: {
    width: '100%', padding: '12px 16px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    color: 'var(--text-primary)', fontSize: '15px', fontFamily: 'var(--font-body)',
    outline: 'none', marginBottom: '16px', transition: 'border-color 0.2s',
  },
  btnPrimary: {
    width: '100%', padding: '14px', background: 'linear-gradient(135deg, #9d6fff, var(--purple-deep))',
    border: 'none', borderRadius: 'var(--radius)', color: '#fff',
    fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase',
    cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 500,
    boxShadow: '0 8px 28px rgba(124,58,237,0.3)', transition: 'all 0.2s',
    marginBottom: '16px',
  },
  divider: {
    display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0 16px',
    color: 'var(--text-faint)', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase',
  },
  divLine: { flex: 1, height: '1px', background: 'var(--border)' },
  btnGoogle: {
    width: '100%', padding: '13px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    color: 'var(--text-primary)', fontSize: '14px', cursor: 'pointer',
    fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: '10px', transition: 'all 0.2s',
  },
  error: {
    background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)',
    borderRadius: 'var(--radius)', padding: '12px 14px', marginBottom: '16px',
    color: '#f87171', fontSize: '13px',
  },
  footer: { textAlign: 'center', marginTop: '24px', fontSize: '12px', color: 'var(--text-faint)' },
  footerLink: { color: 'var(--purple)', textDecoration: 'none' },
};

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/'); }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (tab === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/');
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSent(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
  }

  if (sent) return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>✉️</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '12px' }}>Check your email</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.7 }}>
            We sent a confirmation link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>.<br />
            Click it to activate your account and start generating scripts.
          </p>
          <button style={{ ...S.btnGoogle, marginTop: '24px', justifyContent: 'center' }} onClick={() => setSent(false)}>
            ← Back to login
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>Harmon Bros <span style={S.logoAccent}>×</span> Healing</div>
        <div style={S.tagline}>Script Generator</div>

        <div style={S.tabs}>
          <button style={S.tab(tab === 'login')} onClick={() => { setTab('login'); setError(''); }}>Login</button>
          <button style={S.tab(tab === 'signup')} onClick={() => { setTab('signup'); setError(''); }}>Sign Up</button>
        </div>

        {error && <div style={S.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={S.label}>Email</label>
          <input
            style={S.input} type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com" required
            onFocus={e => e.target.style.borderColor = 'var(--purple)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <label style={S.label}>Password</label>
          <input
            style={S.input} type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••" required minLength={6}
            onFocus={e => e.target.style.borderColor = 'var(--purple)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <button style={S.btnPrimary} type="submit" disabled={loading}>
            {loading ? '...' : tab === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>
        </form>

        <div style={S.divider}><div style={S.divLine} />or<div style={S.divLine} /></div>

        <button style={S.btnGoogle} onClick={handleGoogle}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div style={S.footer}>
          {tab === 'login' ? (
            <>Don't have an account? <a style={S.footerLink} href="#" onClick={e => { e.preventDefault(); setTab('signup'); }}>Sign up free</a></>
          ) : (
            <>Already have an account? <a style={S.footerLink} href="#" onClick={e => { e.preventDefault(); setTab('login'); }}>Sign in</a></>
          )}
        </div>
      </div>
    </div>
  );
}
