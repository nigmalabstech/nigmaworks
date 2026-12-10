import type { TeamMember } from '@nigmaworks/shared';
import { Section } from '@/components/ui/Section';
import { Reveal } from '@/components/ui/Reveal';
import { Avatar } from '@/components/ui/Avatar';

export function Team({ members }: { members: TeamMember[] }) {
  const sorted = [...members].sort((a, b) => a.order - b.order);

  return (
    <Section
      id="team"
      eyebrow="Meet the team"
      title="The people putting the pieces together"
      intro="A small, focused team of builders. You work directly with the people who design and ship your product."
      className="bg-surface-tint/50"
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {sorted.map((m) => (
          <li key={m.id}>
            <Reveal className="h-full">
              <article className="h-full overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
                <Avatar name={m.fullName} photoUrl={m.photoUrl} className="aspect-square w-full" />
                <div className="p-5">
                  <h3 className="text-lg font-bold">{m.fullName}</h3>
                  <p className="mt-1 text-sm font-medium text-primary">{m.role}</p>
                  {m.bio && <p className="mt-3 text-sm text-muted">{m.bio}</p>}
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
