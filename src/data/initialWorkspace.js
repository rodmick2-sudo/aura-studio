export const WORKSPACE_KEY = 'aura_studio_workspace_v1';

export const createDefaultBrandKit = (overrides = {}) => ({
  visualAnchors:
    '26-year-old Brazilian-Italian woman, warm olive skin, chestnut wavy hair, hazel-brown eyes, natural skin texture, subtle freckles',
  wardrobeLighting:
    'Tailored Mediterranean linen, warm golden-hour sunlight, shallow depth of field, 35mm film grain',
  negativeRules:
    'No plastic airbrushed skin, no extra fingers, no distorted hands, no harsh studio flash, no watermarks',
  swatches: [
    { id: 'sw-1', name: 'Tuscan Terracotta', hex: '#C86D51' },
    { id: 'sw-2', name: 'Warm Sand', hex: '#E6D5B8' },
    { id: 'sw-3', name: 'Espresso Ink', hex: '#2B2118' },
    { id: 'sw-4', name: 'Olive Grove', hex: '#5C6B54' },
  ],
  ...overrides,
});

export const createDefaultPresets = (personaName, promptText, aspectRatio, tone) => [
  {
    id: `preset-${personaName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-1`,
    name: `${personaName} Signature Scene`,
    personaName,
    tone,
    aspectRatio,
    prompt: promptText,
    savedAt: 'Starter Preset',
  },
];

export const INITIAL_PERSONAS = {
  'andrea-costa': {
    id: 'andrea-costa',
    name: 'Andrea Costa',
    tone: 'Editorial & Warm',
    aspectRatio: '4:5 (Instagram)',
    presetTitle: 'Florence Golden Hour',
    prompt:
      'Golden hour portrait in Florence, soft natural window light, linen blazer, editorial lifestyle photography',
    brandKit: createDefaultBrandKit(),
    presets: createDefaultPresets(
      'Andrea Costa',
      'Golden hour portrait in Florence, soft natural window light, linen blazer, editorial lifestyle photography',
      '4:5 (Instagram)',
      'Editorial & Warm'
    ),
  },
  'sora-solis': {
    id: 'sora-solis',
    name: 'Sora Solis',
    tone: 'Minimalist Luxury',
    aspectRatio: '9:16 (Reels / TikTok)',
    presetTitle: 'Neon Rooftop Dusk',
    prompt:
      'Minimalist evening street scene at blue hour, structured coat, subtle city reflections, vertical editorial framing',
    brandKit: createDefaultBrandKit({
      visualAnchors:
        '24-year-old East Asian woman, sleek dark bob hair, expressive dark eyes, luminous natural skin, confident calm posture',
      wardrobeLighting:
        'Architectural monochrome & metallic accents, soft dusk rim light, crisp 50mm lens, clean editorial contrast',
      negativeRules:
        'No heavy CGI gloss, no extra limbs, no text watermarks, no blown-out highlights',
      swatches: [
        { id: 'sora-1', name: 'Obsidian Slate', hex: '#1E293B' },
        { id: 'sora-2', name: 'Silver Mist', hex: '#CBD5E1' },
        { id: 'sora-3', name: 'Amber Pulse', hex: '#F59E0B' },
        { id: 'sora-4', name: 'Rose Quartz', hex: '#F43F5E' },
      ],
    }),
    presets: createDefaultPresets(
      'Sora Solis',
      'Minimalist evening street scene at blue hour, structured coat, subtle city reflections, vertical editorial framing',
      '9:16 (Reels / TikTok)',
      'Minimalist Luxury'
    ),
  },
};

export function slugifyId(name) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'persona'}-${Date.now().toString(36)}`;
}

export function loadInitialWorkspace() {
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (!raw) {
      return {
        activePersonaId: 'andrea-costa',
        personas: INITIAL_PERSONAS,
      };
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.personas === 'object' &&
      parsed.personas !== null &&
      Object.keys(parsed.personas).length > 0
    ) {
      const validActiveId = parsed.personas[parsed.activePersonaId]
        ? parsed.activePersonaId
        : Object.keys(parsed.personas)[0];
      return {
        activePersonaId: validActiveId,
        personas: parsed.personas,
      };
    }
  } catch {
    // Fallback to clean default workspace
  }
  return {
    activePersonaId: 'andrea-costa',
    personas: INITIAL_PERSONAS,
  };
}