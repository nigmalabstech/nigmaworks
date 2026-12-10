import { Hero } from '@/components/sections/Hero';
import { AiServices } from '@/components/sections/AiServices';
import { Development } from '@/components/sections/Development';
import { Fitstyle } from '@/components/sections/Fitstyle';
import { Team } from '@/components/sections/Team';
import { Contact } from '@/components/sections/Contact';
import { settings, team } from '@/content/site';

export function Home() {
  return (
    <>
      <Hero />
      <AiServices />
      <Development />
      <Fitstyle url={settings.fitstyleUrl} />
      <Team members={team} />
      <Contact />
    </>
  );
}
