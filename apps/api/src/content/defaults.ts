/**
 * Starting content, matching the bundled fallback in apps/web/src/content/site.ts.
 * Used by prisma/seed.ts; fixed ids keep the seed repeatable and let the site match the
 * photos it bundles.
 */
export const teamSeed = [
  {
    id: 'oluwatobiloba',
    fullName: 'Akinkuotu Oluwatobiloba Daniel',
    role: 'Founder & CEO',
    order: 0,
  },
  { id: 'adara', fullName: 'Adara Gladness Ademide', role: 'Co-founder & CTO', order: 1 },
  { id: 'bright', fullName: 'Akinkuotu Bright Toluwase', role: 'Software Engineer', order: 2 },
  { id: 'testimony', fullName: 'Obiyan Testimony Osamuladiame', role: 'CFO', order: 3 },
];

export const serviceSeed = [
  {
    id: 'ai-video',
    category: 'AI' as const,
    title: 'AI Video Creation',
    audience: 'For businesses and individuals',
    summary:
      'Eye-catching AI-generated video for campaigns, products and stories, produced fast and tailored to your brand.',
    tags: ['Marketing videos', 'VLM training data', 'Entertainment', 'Social content'],
    icon: 'clapperboard',
    order: 0,
  },
  {
    id: 'ai-model-training',
    category: 'AI' as const,
    title: 'AI Model Training',
    audience: 'For AI startups and individuals',
    summary:
      'We collect and prepare data, then train and evaluate models that fit your product, from prototype to production.',
    tags: ['Computer vision', 'LLMs', 'Text classifiers', 'Fine-tuning'],
    icon: 'brain',
    order: 1,
  },
  {
    id: 'web',
    category: 'DEVELOPMENT' as const,
    title: 'Web',
    audience: 'For individuals and businesses',
    summary: 'Fast, accessible websites and web apps that look sharp on every screen.',
    tags: [],
    icon: 'globe',
    order: 0,
  },
  {
    id: 'mobile',
    category: 'DEVELOPMENT' as const,
    title: 'Mobile',
    audience: 'For individuals and businesses',
    summary: 'Android and iOS apps from one codebase, built for real-world networks.',
    tags: [],
    icon: 'smartphone',
    order: 1,
  },
  {
    id: 'desktop',
    category: 'DEVELOPMENT' as const,
    title: 'Desktop',
    audience: 'For individuals and businesses',
    summary: 'Windows, macOS and Linux tools that make everyday work simpler.',
    tags: [],
    icon: 'monitor',
    order: 2,
  },
];

/** Default public settings; also what the API returns for any key missing from the database. */
export const settingsDefaults = {
  fitstyleUrl: '',
  contactEmail: 'nigmalabstech@gmail.com',
  phone: '+2349169092924',
  whatsapp: '2349169092924',
};
