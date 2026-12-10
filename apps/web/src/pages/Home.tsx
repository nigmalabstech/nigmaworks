import { Hero } from '@/components/sections/Hero';
import { AiServices } from '@/components/sections/AiServices';
import { Development } from '@/components/sections/Development';
import { Work } from '@/components/sections/Work';
import { Team } from '@/components/sections/Team';
import { Contact } from '@/components/sections/Contact';
import { useSettings } from '@/lib/content';

export function Home() {
  const { fitstyleUrl } = useSettings();
  return (
    <>
      <Hero />
      <Work fitstyleUrl={fitstyleUrl} />
      <AiServices />
      <Development />
      <Team />
      <Contact />
    </>
  );
}
