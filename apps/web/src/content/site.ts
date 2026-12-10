import type { Service, SiteSettings, TeamMember } from '@nigmaworks/shared';
import ceoPhoto from '@/assets/team/oluwatobiloba-akinkuotu.jpg?w=400&format=webp&imagetools';
import ctoPhoto from '@/assets/team/adara-ademide.jpg?w=400&format=webp&imagetools';

/**
 * Bundled site content, matching the API's seed (apps/api/src/content/defaults.ts).
 * Shown instantly on first paint and kept whenever the API is slow or down; read it through
 * the hooks in lib/content.ts rather than importing it directly.
 */

export const settings: SiteSettings = {
  fitstyleUrl: '', // TODO: add once Fitstyle is live (later editable in the admin)
  contactEmail: 'nigmalabstech@gmail.com',
  phone: '+2349169092924',
  whatsapp: '2349169092924',
};

export const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'ai-services', label: 'AI Services' },
  { id: 'development', label: 'Development' },
  { id: 'team', label: 'Team' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof navLinks)[number]['id'];

/** Photos shipped with the site, by team member id, used until one is uploaded in the admin. */
export const bundledPhotos: Record<string, string> = {
  oluwatobiloba: ceoPhoto,
  adara: ctoPhoto,
};

export const team: TeamMember[] = [
  {
    id: 'oluwatobiloba',
    fullName: 'Akinkuotu Oluwatobiloba Daniel',
    role: 'Founder & CEO',
    order: 0,
  },
  {
    id: 'adara',
    fullName: 'Adara Gladness Ademide',
    role: 'Co-founder & CTO',
    order: 1,
  },
  {
    id: 'bright',
    fullName: 'Akinkuotu Bright Toluwase',
    role: 'Software Engineer',
    order: 2,
  },
  {
    id: 'testimony',
    fullName: 'Obiyan Testimony Osamuladiame',
    role: 'CFO',
    order: 3,
  },
];

export const services: Service[] = [
  {
    id: 'ai-video',
    category: 'AI',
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
    category: 'AI',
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
    category: 'DEVELOPMENT',
    title: 'Web',
    audience: 'For individuals and businesses',
    summary: 'Fast, accessible websites and web apps that look sharp on every screen.',
    tags: [],
    icon: 'globe',
    order: 0,
  },
  {
    id: 'mobile',
    category: 'DEVELOPMENT',
    title: 'Mobile',
    audience: 'For individuals and businesses',
    summary: 'Android and iOS apps from one codebase, built for real-world networks.',
    tags: [],
    icon: 'smartphone',
    order: 1,
  },
  {
    id: 'desktop',
    category: 'DEVELOPMENT',
    title: 'Desktop',
    audience: 'For individuals and businesses',
    summary: 'Windows, macOS and Linux tools that make everyday work simpler.',
    tags: [],
    icon: 'monitor',
    order: 2,
  },
];

export const processSteps = [
  { title: 'Discover', text: 'We learn your goals, users and constraints.' },
  { title: 'Design', text: 'We shape the experience and agree on the plan.' },
  { title: 'Build', text: 'We develop in short cycles you can see and test.' },
  { title: 'Launch', text: 'We ship, measure and keep improving with you.' },
] as const;
