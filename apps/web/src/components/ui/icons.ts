import { BrainCircuit, Clapperboard, Globe, Monitor, Smartphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Maps the icon keys stored in content/API to icon components. */
export const ICONS: Record<string, LucideIcon> = {
  clapperboard: Clapperboard,
  brain: BrainCircuit,
  globe: Globe,
  smartphone: Smartphone,
  monitor: Monitor,
};
