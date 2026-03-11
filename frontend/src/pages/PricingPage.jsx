import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { createCheckout } from '../lib/api.js';
import { FREE_LIMIT } from '../lib/data.js';
import Layout from '../components/Layout.jsx';

export default function PricingPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isPro = profile?.plan === 'pro';

  async function handleUpgrade() {
    if (!user) { navigate('/auth'); return; }
    setLoading(true); setError('');
    try {
      const { url } = await createCheckout();
      window.location.href = url;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const free = [
    `${FREE_LIMIT} scripts total (lifetime)`,
    '65+ viral hook library',
    '4 Harmon Bros templates',
    'AI-powered generation',
    'Script history',
  ];
  const pro = [
    'Unlimited script generation',
    'Use your own Anthropic API key',
    'Zero per-script cost to you',
    'Full hook & template library',
    'Full script history',
    'Priority support',
    'All future features',
  ];

  return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '820px', margin: '0 auto', padding: '64px 24px', animation: 'fadeUp 0.4s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '4px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '16px' }}>Pricing</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px,5vw,48px)', marginBottom: '16px', letterSpacing: '-0.3px' }}>
            Simple, one-time pricing
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px', maxWidth: '480px', margin: '0 auto' }}>
            Start free. Upgrade once and generate unlimited scripts forever — using your own Anthropic API key.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Free */}
          <div style={{ padding: '36px', border: '1px solid var(--border)', borderRadius: '12px', background: 'var(--bg-card)' }}>
            <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px' }}>Free</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', marginBottom: '4px' }}>$0</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '28px' }}>Forever free</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
              {free.map(f => (
                <div key={f} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--text-faint)', marginTop: '2px' }}>○</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{f}</span>
                </div>
              ))}
            </div>

            {user ? (
              <Link to="/" style={{
                display: 'block', textAlign: 'center', padding: '13px',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px',
                letterSpacing: '1px', transition: 'all 0.2s',
              }}>Current Plan</Link>
            ) : (
              <Link to="/auth" style={{
                display: 'block', textAlign: 'center', padding: '13px',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text-primary)', textDecoration: 'none', fontSize: '13px',
                letterSpacing: '1px', background: 'rgba(255,255,255,0.04)',
              }}>Get Started Free →</Link>
            )}
          </div>

          {/* Pro */}
          <div style={{ padding: '36px', border: '1px solid rgba(180,140,255,0.45)', borderRadius: '12px', background: 'rgba(124,58,237,0.06)', position: 'relative', overflow: 'hidden' }}>
            {/* Glow */}
            <div style={{ position: 'absolute', top: '-60px', right: '-40px', width: '180px', height: '180px', background: 'rgba(124,58,237,0.15)', borderRadius: '50%', filter: 'blur(40px)', pointerEvents: 'none' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--gold)' }}>Pro</div>
              <span style={{ fontSize: '10px', background: 'rgba(244,201,78,0.12)', border: '1px solid rgba(244,201,78,0.25)', color: 'var(--gold)', padding: '2px 8px', borderRadius: '10px', letterSpacing: '1px' }}>BEST VALUE</span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', marginBottom: '4px' }}>$<span id="price">??</span></div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>One-time payment</div>
            <div style={{ fontSize: '12px', color: 'var(--green)', marginBottom: '28px' }}>✓ No subscription. No monthly fee. Ever.</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
              {pro.map(f => (
                <div key={f} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--purple)', marginTop: '2px', flexShrink: 0 }}>✦</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{f}</span>
                </div>
              ))}
            </div>

            {error && <div style={{ color: 'var(--red)', fontSize: '13px', marginBottom: '12px' }}>{error}</div>}

            {isPro ? (
              <div style={{ textAlign: 'center', padding: '13px', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', borderRadius: 'var(--radius)', color: 'var(--green)', fontSize: '13px' }}>
                ✓ You're on Pro!
              </div>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={loading}
                style={{
                  width: '100%', padding: '15px',
                  background: 'linear-gradient(135deg,#9d6fff,var(--purple-deep))',
                  border: 'none', borderRadius: 'var(--radius)', color: '#fff',
                  fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase',
                  cursor: loading ? 'wait' : 'pointer', fontFamily: 'var(--font-body)',
                  fontWeight: 500, boxShadow: '0 8px 28px rgba(124,58,237,0.4)',
                  opacity: loading ? 0.7 : 1, transition: 'all 0.2s',
                }}
              >
                {loading ? 'Redirecting to Checkout…' : 'Upgrade to Pro →'}
              </button>
            )}

            <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-faint)', marginTop: '12px' }}>
              Powered by Stripe · Secure checkout
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div style={{ marginTop: '64px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '28px', textAlign: 'center' }}>Common questions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              ["What's an Anthropic API key?", "It's your personal key to Claude AI. Create a free account at console.anthropic.com and generate a key. You pay Anthropic directly for usage (~$0.003 per script), not us."],
              ["How much does the API cost per script?", "Each script generation costs roughly $0.003–$0.005 (less than half a cent). At $5 of API credit you'd generate ~1,000+ scripts."],
              ["Can I upgrade later?", "Yes — your 5 free scripts never expire. Upgrade whenever you're ready."],
              ["Is this a subscription?", "No. Pay once, use forever. We don't believe in recurring charges for tools you already own."],
            ].map(([q, a]) => (
              <div key={q} style={{ padding: '20px 24px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-card)' }}>
                <div style={{ fontSize: '15px', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>{q}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7 }}>{a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
