import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { saveApiKey } from '../lib/api.js';
import Layout from '../components/Layout.jsx';

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const isPro = profile?.plan === 'pro';
  const hasKey = !!profile?.anthropic_api_key;

  async function handleSave(e) {
    e.preventDefault();
    if (!apiKey.startsWith('sk-ant-')) {
      setError('Invalid key format. Anthropic API keys start with sk-ant-');
      return;
    }
    setSaving(true); setError('');
    try {
      await saveApiKey(apiKey);
      setSaved(true); setApiKey('');
      await refreshProfile();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inp = { width: '100%', padding: '12px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', fontSize: '14px', fontFamily: 'var(--font-body)', outline: 'none' };
  const lbl = { display: 'block', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' };

  return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '64px 24px', animation: 'fadeIn 0.3s ease' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '8px' }}>Settings</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Manage your account and API key</p>

        {/* Account info */}
        <div style={{ padding: '24px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-card)', marginBottom: '20px' }}>
          <div style={{ ...lbl, marginBottom: '12px' }}>Account</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '4px' }}>Email</div>
              <div style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{user?.email}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '4px' }}>Plan</div>
              <div style={{ fontSize: '14px', color: isPro ? 'var(--gold)' : 'var(--text-primary)' }}>
                {isPro ? '✦ Pro (Lifetime)' : 'Free'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '4px' }}>Scripts Generated</div>
              <div style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{profile?.scripts_used || 0}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '4px' }}>API Key</div>
              <div style={{ fontSize: '14px', color: hasKey ? 'var(--green)' : 'var(--text-muted)' }}>{hasKey ? '✓ Configured' : 'Not set'}</div>
            </div>
          </div>
        </div>

        {/* API Key section */}
        <div style={{ padding: '24px', border: `1px solid ${isPro ? 'var(--border)' : 'rgba(255,255,255,0.06)'}`, borderRadius: 'var(--radius)', background: isPro ? 'var(--bg-card)' : 'rgba(255,255,255,0.02)', marginBottom: '20px', opacity: isPro ? 1 : 0.6 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={lbl}>Anthropic API Key</div>
            {!isPro && <span style={{ fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--gold)', border: '1px solid rgba(244,201,78,0.25)', padding: '3px 8px', borderRadius: '10px' }}>Pro Only</span>}
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.7 }}>
            Your key is stored securely and used only for your script generation requests.
            Get yours at <a href="https://console.anthropic.com" target="_blank" rel="noopener" style={{ color: 'var(--purple)' }}>console.anthropic.com</a>.
          </p>

          {!isPro ? (
            <Link to="/pricing" style={{ display: 'inline-block', padding: '10px 20px', background: 'linear-gradient(135deg,#9d6fff,var(--purple-deep))', borderRadius: 'var(--radius)', color: '#fff', textDecoration: 'none', fontSize: '12px', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
              Upgrade to Pro to Add Key →
            </Link>
          ) : (
            <form onSubmit={handleSave}>
              {hasKey && (
                <div style={{ padding: '10px 14px', background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 'var(--radius)', fontSize: '13px', color: 'var(--green)', marginBottom: '12px' }}>
                  ✓ API key is saved. Enter a new one below to replace it.
                </div>
              )}
              <input
                style={inp}
                type="password"
                placeholder="sk-ant-api03-..."
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                onFocus={e => e.target.style.borderColor = 'var(--purple)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
              {error && <div style={{ color: 'var(--red)', fontSize: '13px', marginTop: '8px' }}>{error}</div>}
              {saved && <div style={{ color: 'var(--green)', fontSize: '13px', marginTop: '8px' }}>✓ API key saved successfully!</div>}
              <button
                type="submit"
                disabled={saving || !apiKey}
                style={{ marginTop: '12px', padding: '11px 24px', background: 'linear-gradient(135deg,#9d6fff,var(--purple-deep))', border: 'none', borderRadius: 'var(--radius)', color: '#fff', fontSize: '12px', letterSpacing: '1.5px', textTransform: 'uppercase', cursor: saving ? 'wait' : 'pointer', fontFamily: 'var(--font-body)', opacity: saving || !apiKey ? 0.6 : 1 }}>
                {saving ? 'Saving…' : 'Save Key'}
              </button>
            </form>
          )}
        </div>

        {/* Danger zone */}
        <div style={{ padding: '24px', border: '1px solid rgba(248,113,113,0.15)', borderRadius: 'var(--radius)', background: 'rgba(248,113,113,0.04)' }}>
          <div style={{ ...lbl, color: '#f87171', marginBottom: '8px' }}>Sign Out</div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '14px' }}>You'll need to sign in again to access the generator.</p>
          <Link to="/auth" onClick={async () => { const { supabase } = await import('../lib/supabase.js'); await supabase.auth.signOut(); }} style={{ display: 'inline-block', padding: '9px 18px', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius)', color: '#f87171', textDecoration: 'none', fontSize: '12px', letterSpacing: '1px', background: 'rgba(248,113,113,0.06)' }}>
            Sign Out →
          </Link>
        </div>
      </div>
    </Layout>
  );
}
