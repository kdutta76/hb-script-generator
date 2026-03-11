import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import Layout from '../components/Layout.jsx';
import { generateScript, getHistory } from '../lib/api.js';
import { HOOK_LIBRARY, TEMPLATES, hookTypes, HOOKS_PER_PAGE, FREE_LIMIT, EXAMPLE_TOPICS } from '../lib/data.js';

/* ── tiny shared style helpers ──────────────────────────────────────────── */
const pill = (active) => ({
  fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase',
  padding: '6px 14px', borderRadius: '20px', cursor: 'pointer', border: 'none',
  fontFamily: 'var(--font-body)', transition: 'all 0.2s',
  background: active ? 'rgba(180,140,255,0.15)' : 'transparent',
  color: active ? 'var(--purple)' : 'var(--text-muted)',
  borderWidth: '1px', borderStyle: 'solid',
  borderColor: active ? 'rgba(180,140,255,0.35)' : 'transparent',
});

const card = (selected) => ({
  padding: '18px 20px', borderRadius: 'var(--radius)', cursor: 'pointer',
  border: `1px solid ${selected ? 'rgba(180,140,255,0.45)' : 'var(--border)'}`,
  background: selected ? 'rgba(180,140,255,0.08)' : 'var(--bg-card)',
  transition: 'all 0.2s',
});

const btnP = {
  background: 'linear-gradient(135deg,#9d6fff,var(--purple-deep))',
  color: '#fff', border: 'none', borderRadius: 'var(--radius)',
  padding: '14px 28px', fontSize: '13px', letterSpacing: '2px',
  textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'var(--font-body)',
  fontWeight: 500, boxShadow: '0 6px 24px rgba(124,58,237,0.3)', transition: 'all 0.2s',
};

const btnS = {
  background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)',
  border: '1px solid var(--border)', borderRadius: 'var(--radius)',
  padding: '13px 22px', fontSize: '12px', letterSpacing: '1.5px',
  textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'var(--font-body)',
  transition: 'all 0.2s',
};

function Dots() {
  return (
    <span style={{ display: 'inline-flex', gap: '5px', alignItems: 'center' }}>
      {[0,1,2].map(i => (
        <span key={i} style={{
          width: '6px', height: '6px', borderRadius: '50%', background: 'var(--purple)',
          animation: 'pulse 1.2s ease infinite', animationDelay: `${i * 0.2}s`,
          display: 'inline-block',
        }} />
      ))}
    </span>
  );
}

export default function AppPage() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [screen, setScreen] = useState('home'); // home | hooks | result | topic | history
  const [hookFilter, setHookFilter] = useState('All');
  const [hookPage, setHookPage] = useState(0);
  const [selectedHook, setSelectedHook] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [topic, setTopic] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [coachName, setCoachName] = useState('');
  const [methodology, setMethodology] = useState('');
  const [script, setScript] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [localUsed, setLocalUsed] = useState(profile?.scripts_used || 0);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => { if (profile) setLocalUsed(profile.scripts_used || 0); }, [profile]);

  const isPro = profile?.plan === 'pro';
  const atLimit = !isPro && localUsed >= FREE_LIMIT;

  const filtered = hookFilter === 'All' ? HOOK_LIBRARY : HOOK_LIBRARY.filter(h => h.type === hookFilter);
  const totalPages = Math.ceil(filtered.length / HOOKS_PER_PAGE);
  const paged = filtered.slice(hookPage * HOOKS_PER_PAGE, (hookPage + 1) * HOOKS_PER_PAGE);

  async function runGenerate(h, tmpl, t) {
    if (atLimit) { navigate('/pricing'); return; }
    setGenerating(true); setScript(''); setError('');
    try {
      const res = await generateScript({ hook: h, templateKey: tmpl, topic: t, coachName, methodology });
      setScript(res.script);
      setLocalUsed(res.scripts_used);
      await refreshProfile();
      setScreen('result');
    } catch (err) {
      if (err.code === 'free_limit_reached') {
        navigate('/pricing');
      } else if (err.code === 'no_api_key') {
        navigate('/settings');
      } else {
        setError(err.message || 'Generation failed. Please try again.');
      }
    } finally {
      setGenerating(false);
    }
  }

  async function loadHistory() {
    setLoadingHistory(true);
    try { setHistory(await getHistory()); } catch (_) {}
    setLoadingHistory(false);
  }

  /* ── HOME ── */
  if (screen === 'home') return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '64px 24px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '64px', animation: 'fadeUp 0.5s ease' }}>
          <div style={{ fontSize: '11px', letterSpacing: '4px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '20px' }}>
            Viral Reel Script Generator
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px,6vw,58px)', lineHeight: 1.15, marginBottom: '20px', letterSpacing: '-0.5px' }}>
            Scripts that sell healing<br />
            <em style={{ color: 'var(--purple)', fontStyle: 'italic' }}>with humor, heart & Harmon Bros. DNA</em>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px', maxWidth: '520px', margin: '0 auto 40px', lineHeight: 1.8 }}>
            Built for life coaches & healers who want scroll-stopping, client-converting reels. Write, download, and film — no copy-paste required.
          </p>

          {/* Usage reminder for free users */}
          {!isPro && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '10px',
              background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
              borderRadius: '20px', padding: '8px 18px', marginBottom: '32px',
              fontSize: '12px', color: 'var(--text-muted)',
            }}>
              <span>{localUsed}/{FREE_LIMIT} free scripts used</span>
              {localUsed >= 3 && <span style={{ color: 'var(--gold)' }}>· <a href="/pricing" style={{ color: 'var(--purple)', textDecoration: 'none' }}>Upgrade for unlimited →</a></span>}
            </div>
          )}

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button style={btnP} onClick={() => setScreen('hooks')}>
              ✦ Generate Script
            </button>
            <button style={btnS} onClick={() => setScreen('topic')}>
              📝 Script on My Topic
            </button>
            <button style={{ ...btnS, padding: '13px 18px' }} onClick={() => { setScreen('history'); loadHistory(); }}>
              📂 History
            </button>
          </div>
        </div>

        {/* Feature grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '16px' }}>
          {[
            { icon: '⚡', label: `${HOOK_LIBRARY.length}+ Viral Hooks`, desc: 'Curated for healing niche' },
            { icon: '🎭', label: '4 Script Templates', desc: 'Harmon Bros framework' },
            { icon: '🤖', label: 'AI Script Writing', desc: 'Claude-powered, coaching-specific' },
            { icon: '💾', label: 'Save & History', desc: 'All scripts in one place' },
          ].map(f => (
            <div key={f.label} style={{ padding: '20px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-card)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{f.icon}</div>
              <div style={{ fontSize: '13px', color: 'var(--text-primary)', marginBottom: '4px', fontWeight: 500 }}>{f.label}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );

  /* ── TOPIC INPUT ── */
  if (screen === 'topic') return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '660px', margin: '0 auto', padding: '64px 24px', animation: 'fadeIn 0.3s ease' }}>
        <button style={{ ...btnS, padding: '8px 16px', fontSize: '11px', marginBottom: '32px' }} onClick={() => setScreen('home')}>← Back</button>
        <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '12px' }}>Script on My Topic</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '8px' }}>What do you want your reel to be about?</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '14px' }}>
          Describe your topic in detail. The AI picks the best hook and template.
        </p>

        <textarea
          style={{
            width: '100%', minHeight: '120px', padding: '16px', background: 'var(--bg-card)',
            border: '1px solid var(--border)', borderRadius: 'var(--radius)',
            color: 'var(--text-primary)', fontSize: '15px', fontFamily: 'var(--font-display)',
            resize: 'vertical', outline: 'none', marginBottom: '8px', lineHeight: 1.7,
          }}
          placeholder="e.g. helping people release people-pleasing patterns and set boundaries without guilt..."
          value={topicInput}
          onChange={e => setTopicInput(e.target.value)}
          onFocus={e => e.target.style.borderColor = 'var(--purple-deep)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '20px' }}>Be specific — vague topics make generic scripts.</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>Your Name / Brand (optional)</label>
            <input style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
              placeholder="e.g. Sarah, Soulful Living Co." value={coachName} onChange={e => setCoachName(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>Your Methodology (optional)</label>
            <input style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
              placeholder="e.g. IFS, Somatic, EFT" value={methodology} onChange={e => setMethodology(e.target.value)} />
          </div>
        </div>

        {/* Quick start chips */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>Quick Start:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {EXAMPLE_TOPICS.map(t => (
              <button key={t} disabled={!!topicInput.trim()} onClick={() => setTopicInput(t)} style={{
                fontSize: '12px', padding: '6px 14px', borderRadius: '20px', cursor: topicInput.trim() ? 'not-allowed' : 'pointer',
                background: 'rgba(180,140,255,0.06)', border: '1px solid rgba(180,140,255,0.2)',
                color: topicInput.trim() ? 'var(--text-faint)' : 'rgba(180,140,255,0.7)',
                fontFamily: 'var(--font-body)', transition: 'all 0.15s', opacity: topicInput.trim() ? 0.5 : 1,
              }}>{t}</button>
            ))}
          </div>
        </div>

        {error && <div style={{ color: 'var(--red)', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}

        <button
          style={{ ...btnP, width: '100%', opacity: (!topicInput.trim() || generating || atLimit) ? 0.5 : 1 }}
          disabled={!topicInput.trim() || generating || atLimit}
          onClick={() => {
            const h = HOOK_LIBRARY[Math.floor(Math.random() * HOOK_LIBRARY.length)];
            const tmplKeys = Object.keys(TEMPLATES);
            const tmpl = tmplKeys[Math.floor(Math.random() * tmplKeys.length)];
            setSelectedHook(h); setSelectedTemplate(tmpl); setTopic(topicInput.trim());
            runGenerate(h, tmpl, topicInput.trim());
          }}
        >
          {generating ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><Dots /> Writing…</span> : atLimit ? '🔒 Upgrade to Generate' : '✦ Generate AI Script →'}
        </button>
        {atLimit && <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>You've used all {FREE_LIMIT} free scripts. <a href="/pricing" style={{ color: 'var(--purple)' }}>Upgrade to Pro →</a></p>}
      </div>
    </Layout>
  );

  /* ── HOOK PICKER ── */
  if (screen === 'hooks') return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '48px 24px', animation: 'fadeIn 0.3s ease' }}>
        <button style={{ ...btnS, padding: '8px 16px', fontSize: '11px', marginBottom: '32px' }} onClick={() => setScreen('home')}>← Back</button>

        <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '8px' }}>Step 1 of 2</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '24px' }}>Choose your opening hook</h2>

        {/* Filter pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
          {hookTypes.map(t => (
            <button key={t} style={pill(hookFilter === t)} onClick={() => { setHookFilter(t); setHookPage(0); }}>{t}</button>
          ))}
        </div>

        {/* Hook grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '12px', marginBottom: '24px' }}>
          {paged.map((h, i) => (
            <button key={i} style={{ ...card(selectedHook === h), textAlign: 'left', width: '100%', cursor: 'pointer', fontFamily: 'var(--font-body)' }}
              onClick={() => setSelectedHook(h)}>
              <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '8px' }}>{h.type}</div>
              <div style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                "{h.text}"
              </div>
              {selectedHook === h && <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--green)' }}>✓ Selected</div>}
            </button>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '32px' }}>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button key={i} onClick={() => setHookPage(i)} style={{
                width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer',
                background: hookPage === i ? 'var(--purple)' : 'transparent',
                border: '1px solid var(--border)', color: hookPage === i ? '#fff' : 'var(--text-muted)',
                fontSize: '12px', fontFamily: 'var(--font-body)',
              }}>{i + 1}</button>
            ))}
          </div>
        )}

        {selectedHook && <div style={{ borderTop: '1px solid var(--border)', paddingTop: '28px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '16px' }}>Step 2 of 2 — Choose a template</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: '12px', marginBottom: '24px' }}>
            {Object.entries(TEMPLATES).map(([key, t]) => (
              <button key={key} style={{ ...card(selectedTemplate === key), textAlign: 'left', width: '100%', cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                onClick={() => setSelectedTemplate(key)}>
                <div style={{ fontSize: '22px', marginBottom: '8px' }}>{t.icon}</div>
                <div style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>{t.label}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t.desc}</div>
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>Your Name / Brand (optional)</label>
              <input style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                placeholder="e.g. Sarah" value={coachName} onChange={e => setCoachName(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>Methodology (optional)</label>
              <input style={{ width: '100%', padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                placeholder="e.g. IFS, EFT, Somatic" value={methodology} onChange={e => setMethodology(e.target.value)} />
            </div>
          </div>

          {error && <div style={{ color: 'var(--red)', fontSize: '13px', marginBottom: '12px' }}>{error}</div>}

          <button
            style={{ ...btnP, width: '100%', opacity: (!selectedTemplate || generating || atLimit) ? 0.5 : 1 }}
            disabled={!selectedTemplate || generating || atLimit}
            onClick={() => { setTopic(''); runGenerate(selectedHook, selectedTemplate, ''); }}
          >
            {generating ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><Dots /> Writing your script…</span> : '✦ Generate AI Script →'}
          </button>
        </div>}
      </div>
    </Layout>
  );

  /* ── RESULT ── */
  if (screen === 'result') return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '48px 24px', animation: 'fadeIn 0.35s ease' }}>
        <button style={{ ...btnS, padding: '8px 16px', fontSize: '11px', marginBottom: '32px' }} onClick={() => setScreen('home')}>← New Script</button>

        <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '8px' }}>Your Ready-to-Film Reel Script</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '16px' }}>
          {topic ? `Script: "${topic}"` : 'Your Harmon Bros. Healing Script'}
        </h2>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--purple)', border: '1px solid var(--border-bright)', padding: '5px 10px', borderRadius: '2px', background: 'var(--purple-glow)' }}>⚡ AI Generated</span>
          {selectedHook && <span style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--purple)', border: '1px solid var(--border-bright)', padding: '5px 10px', borderRadius: '2px', background: 'var(--purple-glow)' }}>Hook: {selectedHook.type}</span>}
          {selectedTemplate && <span style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--purple)', border: '1px solid var(--border-bright)', padding: '5px 10px', borderRadius: '2px', background: 'var(--purple-glow)' }}>{TEMPLATES[selectedTemplate]?.icon} {TEMPLATES[selectedTemplate]?.label}</span>}
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', padding: '36px', lineHeight: 1.9, fontSize: '15px', whiteSpace: 'pre-wrap', color: '#e8e0d5', fontFamily: 'var(--font-display)', minHeight: '200px' }}>
          {generating && !script && <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}><Dots /><span style={{ fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Writing your script…</span></div>}
          {script}
          {generating && script && <span style={{ marginLeft: '4px' }}><Dots /></span>}
          {error && <div style={{ color: 'var(--red)', fontSize: '14px' }}>{error}</div>}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
          <button style={{ ...btnP, opacity: (!script || generating) ? 0.5 : 1 }} disabled={!script || generating}
            onClick={() => { navigator.clipboard.writeText(script); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
            {copied ? '✓ Copied!' : 'Copy Script'}
          </button>
          <button style={btnS} disabled={generating}
            onClick={() => { const h = HOOK_LIBRARY[Math.floor(Math.random() * HOOK_LIBRARY.length)]; const tmplKeys = Object.keys(TEMPLATES); const tmpl = tmplKeys[Math.floor(Math.random() * tmplKeys.length)]; setSelectedHook(h); setSelectedTemplate(tmpl); runGenerate(h, tmpl, topic); }}>
            ↻ Regenerate
          </button>
          <button style={btnS} onClick={() => {
            const text = script;
            const blob = new Blob([text], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url;
            a.download = `hb-script-${Date.now()}.txt`; a.click();
          }} disabled={!script}>
            ↓ Download .txt
          </button>
        </div>

        {/* Delivery tips */}
        <div style={{ marginTop: '40px', padding: '24px 28px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'rgba(180,140,255,0.04)' }}>
          <div style={{ fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '14px' }}>Harmon Bros Delivery Tips</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {[['Hook delivery', 'Say it before you smile. Deadpan sells.'], ['Pain section', 'Slow down. Let them feel seen.'], ['The shift', 'Energy change = visual moment. Lean in.'], ['CTA', 'One action only. Clear and warm.']].map(([h, d]) => (
              <div key={h}>
                <div style={{ fontSize: '12px', color: 'var(--purple)', marginBottom: '3px' }}>{h}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );

  /* ── HISTORY ── */
  if (screen === 'history') return (
    <Layout profile={profile}>
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '48px 24px', animation: 'fadeIn 0.3s ease' }}>
        <button style={{ ...btnS, padding: '8px 16px', fontSize: '11px', marginBottom: '32px' }} onClick={() => setScreen('home')}>← Home</button>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '24px' }}>Script History</h2>
        {loadingHistory ? <div style={{ textAlign: 'center', padding: '48px' }}><Dots /></div> : history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>📂</div>
            <div>No scripts yet. Generate your first one!</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {history.map(item => (
              <div key={item.id} style={{ padding: '20px 24px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: '4px' }}>{item.template} · {item.hook_type}</div>
                    <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>"{item.hook_text}"</div>
                    {item.topic && <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Topic: {item.topic}</div>}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-faint)' }}>{new Date(item.created_at).toLocaleDateString()}</div>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, maxHeight: '80px', overflow: 'hidden', position: 'relative' }}>
                  {item.script?.slice(0, 200)}…
                </div>
                <button style={{ ...btnS, padding: '7px 14px', fontSize: '11px', marginTop: '12px' }}
                  onClick={() => { setScript(item.script); setSelectedHook({ text: item.hook_text, type: item.hook_type }); setSelectedTemplate(item.template); setTopic(item.topic || ''); setScreen('result'); }}>
                  View Script →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );

  return null;
}
