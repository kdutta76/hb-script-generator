export const HOOK_LIBRARY = [
  { type: "Pattern Interrupt", text: "Stop trying to heal your trauma. You're doing it completely wrong." },
  { type: "Pattern Interrupt", text: "Your self-care routine is actually making you worse. Here's why." },
  { type: "Pattern Interrupt", text: "Everything you've been told about healing anxiety is backwards." },
  { type: "Controversial", text: "Unpopular opinion: therapy alone won't heal you — and your therapist knows it." },
  { type: "Controversial", text: "The self-help industry built a billion-dollar business keeping you stuck. Let me explain." },
  { type: "Controversial", text: "Positive affirmations are keeping you traumatized. Here's the science." },
  { type: "Vulnerable", text: "Three years ago I was crying in my car every single morning before work." },
  { type: "Vulnerable", text: "Can I be honest with you? I built a healing business while I was still falling apart." },
  { type: "Vulnerable", text: "I almost quit coaching because I couldn't figure out why I was still anxious." },
  { type: "Curiosity", text: "Nobody talks about this part of healing — and it's the part that actually matters." },
  { type: "Curiosity", text: "Here's what happens when you actually heal. It's not what the internet told you." },
  { type: "Curiosity", text: "The one thing that changed everything for my most anxious clients." },
  { type: "Aspirational", text: "Imagine waking up and not immediately feeling the weight of everything you haven't done." },
  { type: "Aspirational", text: "Life after healing anxiety looks like this — and yes, it's real." },
  { type: "Educational", text: "Signs your nervous system is stuck in survival mode — and you've been calling it 'just who I am.'" },
  { type: "Educational", text: "The difference between healing your trauma and managing your trauma." },
  { type: "Result Hook", text: "She went from panic attacks every morning to waking up peaceful. In 6 weeks." },
  { type: "Result Hook", text: "He said 'I feel like myself for the first time in 11 years.' Here's what we did." },
  { type: "Permission", text: "You're allowed to outgrow people who refuse to grow with you." },
  { type: "Relatable", text: "POV: You're a healing coach who still cries at grocery store commercials." },
];

export const TEMPLATES = {
  "Pattern Interrupt": {
    label: "Pattern Interrupt",
    icon: "⚡",
    desc: "Introduce a breakthrough concept",
  },
  "Vulnerable Story": {
    label: "Vulnerable Story",
    icon: "💛",
    desc: "Build trust and deep relatability",
  },
  "Myth Buster": {
    label: "Myth Buster",
    icon: "🔥",
    desc: "Position yourself as the expert",
  },
  "Client Result": {
    label: "Client Transformation",
    icon: "✨",
    desc: "Show what's possible for your audience",
  },
};

export const hookTypes = ["All", ...Array.from(new Set(HOOK_LIBRARY.map(h => h.type)))];
export const HOOKS_PER_PAGE = 12;
export const FREE_LIMIT = 5;

export const EXAMPLE_TOPICS = [
  "setting boundaries without guilt",
  "healing after a toxic relationship",
  "overcoming imposter syndrome",
  "nervous system regulation",
  "releasing people-pleasing",
  "inner child healing",
  "high-functioning anxiety",
  "burnout recovery",
];
