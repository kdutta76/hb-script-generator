import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { verifyPayment } from '../lib/api.js';

export default function UpgradeSuccess() {
  const [searchParams] = useSearchParams();
  const { refreshProfile } = useAuth();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) { setStatus('error'); return; }
    verifyPayment(sessionId)
      .then(() => { refreshProfile(); setStatus('success'); })
      .catch(() => setStatus('error'));
  }, [sessionId]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(124,58,237,0.2) 0%, transparent 60%), var(--bg-deep)', padding: '24px' }}>
      <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center', animation: 'fadeUp 0.5s ease' }}>
        {status === 'loading' && (
          <>
            <div style={{ width: '48px', height: '48px', border: '2px solid var(--border)', borderTopColor: 'var(--purple)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 24px' }} />
            <p style={{ color: 'var(--text-muted)' }}>Confirming your upgrade…</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>✦</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginBottom: '12px', color: 'var(--gold)' }}>
              Welcome to Pro!
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '16px', marginBottom: '16px', lineHeight: 1.8 }}>
              Your account has been upgraded. Add your Anthropic API key in Settings to start generating unlimited scripts.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/settings" style={{ padding: '13px 28px', background: 'linear-gradient(135deg,#9d6fff,var(--purple-deep))', borderRadius: 'var(--radius)', color: '#fff', textDecoration: 'none', fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>
                Add API Key →
              </Link>
              <Link to="/" style={{ padding: '13px 22px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '13px', letterSpacing: '1.5px', textTransform: 'uppercase', fontFamily: 'var(--font-body)' }}>
                Start Generating
              </Link>
            </div>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '12px' }}>Something went wrong</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '14px' }}>
              Your payment may have gone through but we couldn't verify it. Please contact support with your session ID: <code style={{ fontSize: '12px', color: 'var(--purple)' }}>{sessionId}</code>
            </p>
            <Link to="/" style={{ color: 'var(--purple)', textDecoration: 'none', fontSize: '14px' }}>← Back to Home</Link>
          </>
        )}
      </div>
    </div>
  );
}
