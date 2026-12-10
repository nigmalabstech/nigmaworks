import { Hero } from '@/components/sections/Hero';
import { AiServices } from '@/components/sections/AiServices';
import { Development } from '@/components/sections/Development';
import { Work } from '@/components/sections/Work';
import { Team } from '@/components/sections/Team';
import { Contact } from '@/components/sections/Contact';
import { settings, team } from '@/content/site';

export function Home() {
  return (
    <>
      <Hero />
      <Work fitstyleUrl={settings.fitstyleUrl} />
      <AiServices />
      <Development />
      <Team members={team} />
      <Contact />
    </>
  );
}
