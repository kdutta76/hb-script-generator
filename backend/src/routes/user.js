import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { supabase } from '../lib/supabase.js';

const router = Router();

// Get user profile + usage
router.get('/profile', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', req.user.id)
    .single();

  if (error) {
    // Auto-create profile if missing
    const { data: newProfile, error: createErr } = await supabase
      .from('profiles')
      .insert({ id: req.user.id, email: req.user.email, plan: 'free', scripts_used: 0 })
      .select()
      .single();
    if (createErr) return res.status(500).json({ error: createErr.message });
    return res.json(newProfile);
  }

  res.json(data);
});

// Save Anthropic API key (pro users only)
router.post('/api-key', requireAuth, async (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey?.startsWith('sk-ant-')) {
    return res.status(400).json({ error: 'Invalid Anthropic API key format. Must start with sk-ant-' });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', req.user.id)
    .single();

  if (profile?.plan !== 'pro') {
    return res.status(403).json({ error: 'API key storage requires Pro plan' });
  }

  const { error } = await supabase
    .from('profiles')
    .update({ anthropic_api_key: apiKey })
    .eq('id', req.user.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

export default router;
