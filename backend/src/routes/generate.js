import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { supabase } from '../lib/supabase.js';

const router = Router();
const FREE_LIMIT = 5;

function buildSystemPrompt() {
  return `You are an expert copywriter trained in the Harmon Brothers framework, specialized for the Life Coach and Healer niche.

HARMON BROTHERS FRAMEWORK:
1. HOOK (0-3s): Pattern interrupt. Deadpan. Stop the scroll. NO smiling yet.
2. PAIN/RELATE (4-15s): Mirror their exact struggle. List what they've already tried.
3. REFRAME (9-20s): New lens. "Here's what nobody tells you..." "You're not broken..."
4. SOLUTION/SHIFT (21-45s): 3-step methodology. Use emoji markers (✨ ❌ 💛). Build excitement.
5. SOCIAL PROOF (36-55s): Specific client result. One quote. Real numbers.
6. CTA (last 5-10s): ONE action. Warm. Direct.

RULES:
- Write to ONE specific person
- Short sentences. Fragments okay.
- [STAGE DIRECTION] cues throughout — critical for filming
- Energy shift each section: deadpan → pain → reframe → hope → warmth
- Specific details beat vague claims always
- Complete ready-to-film script — no content placeholders, only direction brackets
- 45-90 seconds when read aloud

HEALING VOCABULARY: nervous system regulation, somatic work, inner child, people-pleasing, trauma response, dysregulation, window of tolerance, co-regulation, attachment patterns, boundaries, worthiness, burnout, high-functioning anxiety, fawn response, embodiment.`;
}

router.post('/', requireAuth, async (req, res) => {
  const userId = req.user.id;

  // Get profile
  let { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  // Auto-create profile if missing
  if (profileErr || !profile) {
    const { data: newProfile } = await supabase
      .from('profiles')
      .insert({ id: userId, email: req.user.email, plan: 'free', scripts_used: 0 })
      .select()
      .single();
    profile = newProfile;
  }

  // Enforce free limit
  if (profile.plan === 'free' && profile.scripts_used >= FREE_LIMIT) {
    return res.status(402).json({
      error: 'free_limit_reached',
      message: `You've used all ${FREE_LIMIT} free scripts. Upgrade to Pro for unlimited generation with your own API key.`,
      scripts_used: profile.scripts_used,
      limit: FREE_LIMIT,
    });
  }

  // Determine which API key to use
  let apiKey;
  if (profile.plan === 'pro' && profile.anthropic_api_key) {
    apiKey = profile.anthropic_api_key;
  } else if (profile.plan === 'free') {
    apiKey = process.env.ANTHROPIC_API_KEY; // shared key for free users
  } else {
    return res.status(400).json({ error: 'no_api_key', message: 'No API key configured. Please add your Anthropic API key in Settings.' });
  }

  if (!apiKey) {
    return res.status(500).json({ error: 'Server API key not configured' });
  }

  // Build messages
  const { hook, templateKey, topic, coachName, methodology } = req.body;

  const templateDesc = {
    "Pattern Interrupt": "Pattern Interrupt: Hook → Relate to Pain → Reframe → Introduce Shift (3 steps) → Social Proof → CTA",
    "Vulnerable Story": "Vulnerable Story: Emotional Hook → Before State → Turning Point → Transformation → Bridge → CTA",
    "Myth Buster": "Myth Buster: Controversial Hook → Myth #1 + Truth → Myth #2 + Truth → Myth #3 + Truth → Why It Matters → CTA",
    "Client Result": "Client Transformation: Result Hook → The Before → The Journey → The After → CTA",
  };

  const userMessage = `Write a complete ready-to-film reel script.

TEMPLATE: ${templateDesc[templateKey] || templateDesc["Pattern Interrupt"]}
OPENING HOOK: "${hook?.text || hook}"
TOPIC: ${topic || "healing trauma and nervous system regulation"}
${coachName ? `COACH NAME: ${coachName}` : ""}
${methodology ? `METHODOLOGY: ${methodology}` : ""}

Use [BRACKET LABELS] for stage directions. Plain text for all spoken lines.`;

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1200,
        system: buildSystemPrompt(),
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!anthropicRes.ok) {
      const err = await anthropicRes.json().catch(() => ({}));
      if (anthropicRes.status === 401) {
        return res.status(400).json({ error: 'bad_api_key', message: 'Your API key was rejected by Anthropic. Please check it in Settings.' });
      }
      return res.status(500).json({ error: 'anthropic_error', message: err.error?.message || 'AI generation failed' });
    }

    const data = await anthropicRes.json();
    const scriptText = data.content?.find(b => b.type === 'text')?.text || '';

    // Increment usage counter
    await supabase
      .from('profiles')
      .update({ scripts_used: (profile.scripts_used || 0) + 1 })
      .eq('id', userId);

    // Log to history
    await supabase.from('script_history').insert({
      user_id: userId,
      hook_text: hook?.text || hook,
      hook_type: hook?.type || '',
      template: templateKey,
      topic: topic || '',
      script: scriptText,
    });

    res.json({
      script: scriptText,
      scripts_used: (profile.scripts_used || 0) + 1,
      limit: profile.plan === 'free' ? FREE_LIMIT : null,
      plan: profile.plan,
    });

  } catch (err) {
    console.error('Generation error:', err);
    res.status(500).json({ error: 'generation_failed', message: err.message });
  }
});

// Get script history
router.get('/history', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('script_history')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
