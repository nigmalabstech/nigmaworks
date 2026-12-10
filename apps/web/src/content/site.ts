import type { Service, SiteSettings, TeamMember } from '@nigmaworks/shared';
import ceoPhoto from '@/assets/team/oluwatobiloba-akinkuotu.jpg?w=400&format=webp&imagetools';
import ctoPhoto from '@/assets/team/adara-ademide.jpg?w=400&format=webp&imagetools';

/**
 * Bundled site content. The API serves the same data from Phase 4 onwards;
 * this stays as the fallback when the API is slow or down.
 */

export const settings: SiteSettings = {
  fitstyleUrl: '', // TODO: add once Fitstyle is live (later editable in the admin)
  contactEmail: 'nigmalabstech@gmail.com',
  phone: '+2349169092924',
  whatsapp: '2349169092924',
};

/** 09169092924 → "0916 909 2924" for display. */
export const phoneDisplay = '0916 909 2924';

/** WhatsApp chat link with a friendly opening message the visitor can edit before sending. */
export function whatsappHref(message = "Hi NigmaWorks, I'd like to talk about a project.") {
  return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'ai-services', label: 'AI Services' },
  { id: 'development', label: 'Development' },
  { id: 'team', label: 'Team' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof navLinks)[number]['id'];

export const team: TeamMember[] = [
  {
    id: 'oluwatobiloba',
    fullName: 'Akinkuotu Oluwatobiloba Daniel',
    role: 'Founder & CEO',
    photoUrl: ceoPhoto,
    order: 0,
  },
  {
    id: 'adara',
    fullName: 'Adara Gladness Ademide',
    role: 'Co-founder & CTO',
    photoUrl: ctoPhoto,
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

export const aiServices: (Service & { interest: 'ai-video' | 'ai-model-training' })[] = [
  {
    id: 'ai-video',
    interest: 'ai-video',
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
    interest: 'ai-model-training',
    category: 'AI',
    title: 'AI Model Training',
    audience: 'For AI startups and individuals',
    summary:
      'We collect and prepare data, then train and evaluate models that fit your product, from prototype to production.',
    tags: ['Computer vision', 'LLMs', 'Text classifiers', 'Fine-tuning'],
    icon: 'brain',
    order: 1,
  },
];

export const platforms = [
  {
    id: 'web',
    interest: 'web',
    title: 'Web',
    summary: 'Fast, accessible websites and web apps that look sharp on every screen.',
    icon: 'globe',
  },
  {
    id: 'mobile',
    interest: 'mobile',
    title: 'Mobile',
    summary: 'Android and iOS apps from one codebase, built for real-world networks.',
    icon: 'smartphone',
  },
  {
    id: 'desktop',
    interest: 'desktop',
    title: 'Desktop',
    summary: 'Windows, macOS and Linux tools that make everyday work simpler.',
    icon: 'monitor',
  },
] as const;

export const processSteps = [
  { title: 'Discover', text: 'We learn your goals, users and constraints.' },
  { title: 'Design', text: 'We shape the experience and agree on the plan.' },
  { title: 'Build', text: 'We develop in short cycles you can see and test.' },
  { title: 'Launch', text: 'We ship, measure and keep improving with you.' },
] as const;
