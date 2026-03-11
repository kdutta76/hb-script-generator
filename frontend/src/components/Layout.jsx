import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { FREE_LIMIT } from '../lib/data.js';

export default function Layout({ children, profile }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isPro = profile?.plan === 'pro';
  const used = profile?.scripts_used || 0;
  const pct = isPro ? 100 : Math.min((used / FREE_LIMIT) * 100, 100);

  async function handleSignOut() {
    await signOut();
    navigate('/auth');
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-deep)' }}>
      {/* Nav */}
      <nav style={{
        borderBottom: '1px solid var(--border)',
        padding: '0 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '60px',
        background: 'rgba(7,6,14,0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '17px', color: 'var(--text-primary)' }}>
            HB <span style={{ color: 'var(--purple)' }}>Scripts</span>
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Usage pill */}
          {!isPro && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
              borderRadius: '20px', padding: '5px 12px',
            }}>
              <div style={{ width: '60px', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: pct >= 100 ? '#f87171' : 'var(--purple)', borderRadius: '2px', transition: 'width 0.4s' }} />
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
                {used}/{FREE_LIMIT} scripts
              </span>
            </div>
          )}

          {isPro && (
            <span style={{
              fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase',
              color: 'var(--gold)', border: '1px solid rgba(244,201,78,0.3)',
              padding: '4px 10px', borderRadius: '20px', background: 'rgba(244,201,78,0.08)',
            }}>✦ Pro</span>
          )}

          {!isPro && (
            <Link to="/pricing" style={{
              fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase',
              color: 'var(--purple)', border: '1px solid rgba(180,140,255,0.3)',
              padding: '6px 14px', borderRadius: 'var(--radius)', textDecoration: 'none',
              background: 'rgba(180,140,255,0.06)', transition: 'all 0.2s',
            }}>Upgrade</Link>
          )}

          {/* Avatar menu */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                width: '34px', height: '34px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--purple-deep), #4c1d95)',
                border: '1px solid var(--border-bright)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', color: '#fff', fontWeight: 600,
              }}
            >
              {user?.email?.[0]?.toUpperCase() || '?'}
            </button>
            {menuOpen && (
              <div style={{
                position: 'absolute', right: 0, top: '42px',
                background: '#13111e', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '4px', minWidth: '180px',
                zIndex: 200, boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
                animation: 'fadeIn 0.15s ease',
              }}>
                <div style={{ padding: '8px 12px 6px', borderBottom: '1px solid var(--border)', marginBottom: '4px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
                </div>
                {[
                  { label: '⚙ Settings', to: '/settings' },
                  { label: '💎 Pricing', to: '/pricing' },
                ].map(item => (
                  <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} style={{
                    display: 'block', padding: '9px 12px', fontSize: '13px',
                    color: 'var(--text-primary)', textDecoration: 'none', borderRadius: '4px',
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => e.target.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.target.style.background = 'transparent'}
                  >{item.label}</Link>
                ))}
                <button onClick={handleSignOut} style={{
                  display: 'block', width: '100%', textAlign: 'left', padding: '9px 12px',
                  fontSize: '13px', color: '#f87171', background: 'none', border: 'none',
                  cursor: 'pointer', borderRadius: '4px', fontFamily: 'var(--font-body)',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={e => e.target.style.background = 'rgba(248,113,113,0.08)'}
                  onMouseLeave={e => e.target.style.background = 'transparent'}
                >← Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Click outside to close menu */}
      {menuOpen && <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />}

      {children}
    </div>
  );
}
