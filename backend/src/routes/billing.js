import { Router } from 'express';
import Stripe from 'stripe';
import { requireAuth } from '../middleware/auth.js';
import { supabase } from '../lib/supabase.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create Stripe checkout session for one-time Pro upgrade
router.post('/checkout', requireAuth, async (req, res) => {
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, stripe_customer_id')
    .eq('id', req.user.id)
    .single();

  if (profile?.plan === 'pro') {
    return res.status(400).json({ error: 'Already on Pro plan' });
  }

  // Get or create Stripe customer
  let customerId = profile?.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: req.user.email,
      metadata: { supabase_user_id: req.user.id },
    });
    customerId = customer.id;
    await supabase.from('profiles').update({ stripe_customer_id: customerId }).eq('id', req.user.id);
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'HB Script Generator — Pro (Lifetime)',
          description: 'Unlimited script generation with your own Anthropic API key. One-time payment, no subscription.',
          images: [],
        },
        unit_amount: parseInt(process.env.PRO_PRICE_CENTS || '2900'), // $29 default
      },
      quantity: 1,
    }],
    success_url: `${process.env.FRONTEND_URL}/upgrade-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/pricing`,
    metadata: { supabase_user_id: req.user.id },
  });

  res.json({ url: session.url });
});

// Stripe webhook - upgrade user to pro after payment
router.post('/webhook', express_raw_middleware, async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.metadata?.supabase_user_id;

    if (userId) {
      await supabase.from('profiles').update({
        plan: 'pro',
        upgraded_at: new Date().toISOString(),
        stripe_payment_id: session.payment_intent,
      }).eq('id', userId);
    }
  }

  res.json({ received: true });
});

// Raw body needed for Stripe webhook signature verification
function express_raw_middleware(req, res, next) {
  let data = '';
  req.setEncoding('utf8');
  req.on('data', chunk => data += chunk);
  req.on('end', () => { req.body = data; next(); });
}

// Verify payment success and return updated profile
router.get('/verify/:sessionId', requireAuth, async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    if (session.payment_status === 'paid' && session.metadata?.supabase_user_id === req.user.id) {
      // Ensure DB is updated (webhook may have been faster)
      await supabase.from('profiles').update({ plan: 'pro', upgraded_at: new Date().toISOString() }).eq('id', req.user.id);
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', req.user.id).single();
      return res.json({ success: true, profile });
    }
    res.status(400).json({ error: 'Payment not completed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
