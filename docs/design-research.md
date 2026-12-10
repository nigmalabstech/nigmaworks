# Design research: reference sites and suggested improvements

_Researched 10 December 2026, comparing the Phase 2 site (commit `91b2397`) with current studio and AI-company websites._

## Sites reviewed

| Site                                       | Type                        | What stands out                                                                                                                                                                                           |
| ------------------------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [MetaLab](https://www.metalab.com)         | Product design studio       | A three-word promise ("We make interfaces"), then straight into client work. Every client name is a link into a case study. The site is almost entirely work.                                             |
| [thoughtbot](https://thoughtbot.com)       | Design & development agency | Real team faces in the hero. One CTA ("Let's talk"). A featured case study with a measurable result (10x faster releases) and a named client quote. Services grouped by business stage. Closing CTA band. |
| [basement.studio](https://basement.studio) | Creative development studio | Confident, distinctive voice. "Featured Projects", each with a one-line outcome ("sold out inventory in hours"). Capabilities as short lists. Contact is a big email address.                             |
| [Runway](https://runwayml.com)             | AI video company            | The product's own video fills the hero. A partner logo strip sits directly under it.                                                                                                                      |
| [Scale AI](https://scale.com)              | AI training data / models   | One bold claim backed by a statistic ("90% of leading model builders"). A scrolling wall of client outcomes, each in one sentence.                                                                        |

## Patterns that repeat across them

1. **Work comes first.** Every site shows real work (case studies, client names, product footage) within the first screen or two. Proof is the content.
2. **Outcomes, not adjectives.** Projects are described by what changed ("10x release speed", "sold out in hours"), not by how good the work was.
3. **Specific social proof.** Named people, named companies, real numbers. Landing-page research consistently finds generic praise does little, while specific, attributed proof helps ([LanderLab](https://landerlab.io/blog/landing-page-best-practices), [KlientBoost](https://klientboost.com/cro/landing-page-social-proof/)). Treat vendor-reported uplift figures as directional.
4. **People build trust.** Smaller studios (thoughtbot) show faces early. Clients want to know who they will work with.
5. **One clear next step**, repeated at the end of the page.

## How our site compares

**Already strong:**

- **Clear promise:** the poster's headline ("We build what your brand needs") and a consistent voice.
- **Accessibility and comfort:** automatic dark mode, and an accessibility baseline (contrast tests, keyboard support, reduced motion, an axe scan). Several reference sites fall short here, for example small text over busy imagery or a blank black splash before any content loads.
- **Speed and data use:** a fast first load and data-friendly video, which matter for Nigerian mobile users.
- **Real work shown in context:** the food truck film and the Fitstyle app, with an "Enquire" flow that pre-fills the form.

**Gaps:**

- **Proof is scattered and late.** The video is inside a service card and Fitstyle is the fourth section. A visitor scanning the first screen sees abstract shapes, not anything we built.
- **No outcomes or social proof yet.** There are no client names, quotes or results anywhere.
- **The team comes late,** even though four real faces are a strong trust signal for a young studio.
- **Only an outline of how engagements work.** Visitors can't tell what working with us looks like (size, stage, timeline).
- **No closing call to action.** The page ends with the form section and footer, with no final nudge for people who scrolled past the form.

## Suggested improvements (prioritised)

> Rule for all of these: **only real facts.** We should never invent clients, quotes or numbers. Where we have none yet, the slot stays hidden until the admin (Phase 5) lets the team add real ones.

### High impact, small effort

1. **Show our work in the hero.** On desktop, replace or join the abstract shapes with a collage of real work: a looping still from the food truck film and the Fitstyle phone. Keep the shapes as a backdrop. Visitors see what we make in the first second.
2. **Add a "Selected work" section right after the hero.** Use project cards with a thumbnail, a one-line outcome, tags and a link: Fitstyle (app), the food truck film (AI video), and future projects. Fitstyle moves into this section as its featured case study. Add "Work" to the navigation.
3. **A closing call-to-action band** before the footer: "Have an idea? Let's build it." with Start a project and WhatsApp buttons. This mirrors thoughtbot's closing "Let's talk".
4. **Make WhatsApp a first-class contact option.** For Nigerian clients it is often the preferred channel. Add a WhatsApp button next to the main CTA in the hero and the closing band, not only in the contact list.

### High impact, needs input from the team

5. **Write Fitstyle as a short case study:** the problem, what we built, the stack, and a result (users, launch, rating, or a quote). This is the strongest proof we own.
6. **Testimonials and a client strip.** Add them once the team has real, permissioned quotes or client logos. Build the section now but hidden, and fill it from the admin later.
7. **"Ways to work with us"** (thoughtbot's "for every stage"): for example _Validate an idea_ (prototype, 2–3 weeks), _Build your MVP_, and _Grow & maintain_. Optional "starting from" pricing in naira and dollars would remove a big unknown for small businesses. The team decides the offers.
8. **Set a reply-time expectation** on the contact form (for example "We reply within one working day"), but only if the team can commit to it.

### Polish

9. **Faces near the contact form:** a small "You'll speak with Daniel or Adara" line with their photos makes the form feel personal. This needs both to agree, plus photos of Bright and Testimony for the team section.
10. **Sharper outcome-led copy:** rewrite service summaries around results for the client, for example "Launch a marketing video in days, not weeks", once the team is happy the claim is true.

## Questions for the team

- Do we have clients or projects (besides Fitstyle and the food truck film) we are allowed to name?
- Any testimonials we can quote, with name and role?
- Fitstyle facts we can share: launch date, users, store rating?
- What engagement packages do we want to offer, and do we show prices?
- Can we commit to a reply time for enquiries?
